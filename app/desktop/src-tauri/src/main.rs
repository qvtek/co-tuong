// Windows app: the game page in a window, Pikafish as a separate process talked to over UCI (engine.rs).
// The page sees the same window.CtNative as on Android, see CLAUDE.md.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod engine;

use engine::Engine;
use tauri::{Manager, State, WebviewWindowBuilder};

const RELEASES: &str = "https://github.com/qvtek/co-tuong/releases/";

// Calls to the shell are asynchronous and may overtake each other, so lines wait in a queue
// and only one call is on its way at a time. null in the queue means "start the engine".
const BRIDGE: &str = r#"
if (!window.CtNative) {
  const call = (c, a) => window.__TAURI_INTERNALS__.invoke(c, a);
  let q = [], busy = false;
  const pump = async () => {
    if (busy) return;
    busy = true;
    while (q.length) { const ops = q; q = []; try { await call('engine', { ops }); } catch (e) { console.error(e); } }
    busy = false;
  };
  window.CtNative = {
    app: 'windows',
    start: () => { q.push(null); pump(); },
    send: s => { q.push(String(s)); pump(); },
    threads: () => __THREADS__,
    build: () => __BUILD__,
    open: url => { call('open_url', { url }); },
  };
}
"#;

#[tauri::command]
fn engine(eng: State<Engine>, ops: Vec<Option<String>>) {
    for op in ops {
        match op {
            None => eng.start(),
            Some(line) => eng.send(line),
        }
    }
}

// open the download of a new version in the browser; only this repo's release files
#[tauri::command]
fn open_url(url: String) {
    let plain = |c: char| c.is_ascii_alphanumeric() || "/-._".contains(c);
    if !url.strip_prefix(RELEASES).is_some_and(|r| r.chars().all(plain) && !r.contains("..")) {
        return;
    }
    #[cfg(windows)]
    let _ = std::process::Command::new("rundll32").args(["url.dll,FileProtocolHandler", &url]).spawn();
    #[cfg(not(windows))]
    let _ = std::process::Command::new("xdg-open").arg(&url).spawn();
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let dir = app.path().resource_dir()?.join("engine");
            let handle = app.handle().clone();
            app.manage(Engine::new(dir, move |js| {
                if let Some(w) = handle.get_webview_window("main") {
                    let _ = w.eval(js);
                }
            }));
            let threads = std::thread::available_parallelism().map_or(1, |n| n.get());
            // set by GitHub Actions (run number); 0 for a local build, which never asks to update
            let build: u32 = option_env!("CT_BUILD").and_then(|s| s.parse().ok()).unwrap_or(0);
            let js = BRIDGE.replace("__THREADS__", &threads.to_string()).replace("__BUILD__", &build.to_string());
            let conf = app.config().app.windows[0].clone();
            WebviewWindowBuilder::from_config(app.handle(), &conf)?.initialization_script(js).build()?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![engine, open_url])
        .build(tauri::generate_context!())
        .expect("không mở được cửa sổ")
        .run(|app, e| {
            if let tauri::RunEvent::Exit = e {
                app.state::<Engine>().close();
            }
        });
}
