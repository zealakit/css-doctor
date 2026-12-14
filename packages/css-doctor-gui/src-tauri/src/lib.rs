//! CSS Doctor desktop shell (Option B: Node HTTP sidecar + shared React SPA).
//!
//! The Webview loads the production Node server URL. Analysis stays in the
//! existing NAPI binding via that sidecar — this crate does not reimplement
//! Core and does not expose arbitrary shell/filesystem IPC to the frontend.

use std::io::{BufRead, BufReader, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::thread;
use std::time::{Duration, Instant};

use tauri::{Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};

struct SidecarState {
  child: Mutex<Option<Child>>,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let port = match free_loopback_port() {
    Ok(port) => port,
    Err(error) => {
      eprintln!("css-doctor-gui desktop: unable to reserve loopback port ({error})");
      std::process::exit(1);
    }
  };

  let package_root = resolve_package_root();
  let cli_js = package_root.join("dist-server/cli.js");
  if !cli_js.is_file() {
    eprintln!(
      "css-doctor-gui desktop: missing production server at {}.\nRun `pnpm --filter @zealakit/css-doctor-gui build` first.",
      cli_js.display()
    );
    std::process::exit(1);
  }

  let health_token = generate_health_token();
  let mut child = match spawn_sidecar(&package_root, &cli_js, port, &health_token) {
    Ok(child) => child,
    Err(error) => {
      eprintln!("css-doctor-gui desktop: failed to start Node sidecar ({error})");
      std::process::exit(1);
    }
  };

  let url = format!("http://127.0.0.1:{port}/");
  if let Err(error) = wait_for_health(&mut child, port, &health_token, Duration::from_secs(20)) {
    let _ = kill_child(child);
    eprintln!("css-doctor-gui desktop: sidecar health check failed ({error})");
    std::process::exit(1);
  }

  let state = SidecarState {
    child: Mutex::new(Some(child)),
  };

  tauri::Builder::default()
    .manage(state)
    .setup(move |app| {
      let parsed = url
        .parse()
        .map_err(|error| std::io::Error::other(format!("invalid sidecar url: {error}")))?;
      WebviewWindowBuilder::new(app, "main", WebviewUrl::External(parsed))
        .title("CSS Doctor")
        .inner_size(1280.0, 840.0)
        .min_inner_size(960.0, 640.0)
        .resizable(true)
        .build()?;
      Ok(())
    })
    .build(tauri::generate_context!())
    .expect("error while building CSS Doctor desktop shell")
    .run(|app_handle, event| {
      if matches!(event, RunEvent::Exit | RunEvent::ExitRequested { .. }) {
        if let Some(state) = app_handle.try_state::<SidecarState>() {
          if let Ok(mut guard) = state.child.lock() {
            if let Some(child) = guard.take() {
              let _ = kill_child(child);
            }
          }
        }
      }
    });
}

fn resolve_package_root() -> PathBuf {
  let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
  let local = manifest_dir
    .parent()
    .map(Path::to_path_buf)
    .unwrap_or_else(|| PathBuf::from("."));
  if local.join("dist-server/cli.js").is_file() {
    return local;
  }

  if let Ok(exe) = std::env::current_exe() {
    if let Some(dir) = exe.parent() {
      for candidate in [
        dir.join("resources"),
        dir.join("../Resources"),
        dir.to_path_buf(),
      ] {
        if candidate.join("dist-server/cli.js").is_file() {
          return candidate;
        }
      }
    }
  }

  local
}

fn free_loopback_port() -> std::io::Result<u16> {
  let listener = TcpListener::bind(("127.0.0.1", 0))?;
  let port = listener.local_addr()?.port();
  drop(listener);
  Ok(port)
}

fn generate_health_token() -> String {
  #[cfg(unix)]
  {
    use std::io::Read;
    if let Ok(mut file) = std::fs::File::open("/dev/urandom") {
      let mut bytes = [0u8; 16];
      if file.read_exact(&mut bytes).is_ok() {
        return bytes.iter().map(|b| format!("{b:02x}")).collect();
      }
    }
  }
  let nanos = std::time::SystemTime::now()
    .duration_since(std::time::UNIX_EPOCH)
    .map(|d| d.as_nanos())
    .unwrap_or(0);
  let stack_entropy = (&nanos as *const u128) as usize as u64;
  let instant_entropy = Instant::now().elapsed().as_nanos() as u64;
  let pid_entropy = u64::from(std::process::id()).rotate_left(32);
  let mut state = (nanos as u64)
    ^ ((nanos >> 64) as u64)
    ^ pid_entropy
    ^ stack_entropy
    ^ instant_entropy
    ^ 0x9e37_79b9_7f4a_7c15;
  let mut out = String::with_capacity(64);
  for _ in 0..4 {
    state = state.wrapping_add(0x9e37_79b9_7f4a_7c15);
    let mut z = state;
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    z ^= z >> 31;
    out.push_str(&format!("{z:016x}"));
  }
  out
}

fn spawn_sidecar(
  package_root: &Path,
  cli_js: &Path,
  port: u16,
  health_token: &str,
) -> std::io::Result<Child> {
  let node = std::env::var_os("CSS_DOCTOR_GUI_NODE").unwrap_or_else(|| "node".into());
  let mut command = Command::new(node);
  command
    .arg(cli_js)
    .arg("--host")
    .arg("127.0.0.1")
    .arg("--port")
    .arg(port.to_string())
    .arg("--strict-port")
    .arg("--no-open")
    .env("CSS_DOCTOR_GUI_HEALTH_TOKEN", health_token)
    .current_dir(package_root)
    .stdin(Stdio::null())
    .stdout(Stdio::piped())
    .stderr(Stdio::piped());

  let mut child = command.spawn()?;
  pipe_logs("sidecar-stdout", child.stdout.take());
  pipe_logs("sidecar-stderr", child.stderr.take());
  Ok(child)
}

fn pipe_logs<T>(label: &'static str, stream: Option<T>)
where
  T: std::io::Read + Send + 'static,
{
  let Some(stream) = stream else {
    return;
  };
  thread::spawn(move || {
    let reader = BufReader::new(stream);
    for line in reader.lines().flatten() {
      eprintln!("css-doctor-gui desktop:{label}: {line}");
    }
  });
}

fn wait_for_health(
  child: &mut Child,
  port: u16,
  health_token: &str,
  timeout: Duration,
) -> Result<(), String> {
  let started = Instant::now();
  while started.elapsed() < timeout {
    if let Ok(Some(status)) = child.try_wait() {
      return Err(format!("sidecar exited early with status {status}"));
    }
    if http_health_ok(port, health_token) {
      return Ok(());
    }
    thread::sleep(Duration::from_millis(150));
  }
  Err(format!("timed out waiting for http://127.0.0.1:{port}/api/health"))
}

fn http_health_ok(port: u16, expected_token: &str) -> bool {
  let addr = SocketAddr::from(([127, 0, 0, 1], port));
  let Ok(mut stream) = TcpStream::connect_timeout(&addr, Duration::from_millis(400)) else {
    return false;
  };
  let _ = stream.set_read_timeout(Some(Duration::from_secs(1)));
  let _ = stream.set_write_timeout(Some(Duration::from_secs(1)));
  let request =
    format!("GET /api/health HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n");
  if stream.write_all(request.as_bytes()).is_err() {
    return false;
  }
  let mut reader = BufReader::new(stream);
  let mut status = String::new();
  if reader.read_line(&mut status).is_err() || !status.contains(" 200 ") {
    return false;
  }
  let mut line = String::new();
  loop {
    line.clear();
    if reader.read_line(&mut line).unwrap_or(0) == 0 {
      break;
    }
    let trimmed = line.trim();
    if trimmed.is_empty() {
      break;
    }
    if let Some((name, value)) = trimmed.split_once(':') {
      if name.trim().eq_ignore_ascii_case("x-css-doctor-token")
        && value.trim() == expected_token
      {
        return true;
      }
    }
  }
  false
}

fn kill_child(mut child: Child) -> std::io::Result<()> {
  let _ = child.kill();
  let _ = child.wait();
  Ok(())
}
