fn main() {
    // include_dir's proc macro does not track directory changes itself.
    println!("cargo:rerun-if-changed=../../web/dist");
}
