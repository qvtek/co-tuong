fn main() {
    println!("cargo:rerun-if-env-changed=CT_BUILD");
    tauri_build::build()
}
