locals {
  assets_dir = "${var.open_next_dir}/assets"
  # Prebuilt by `pnpm build:lambda` with `zip -y`: re-zipping copied folders breaks pnpm symlinks.
  server_zip = "${var.open_next_dir}/server-function.zip"
  image_zip  = "${var.open_next_dir}/image-function.zip"
  cache_dir  = "${var.open_next_dir}/cache"

  content_types = {
    css   = "text/css"
    html  = "text/html"
    ico   = "image/x-icon"
    jpeg  = "image/jpeg"
    jpg   = "image/jpeg"
    js    = "application/javascript"
    json  = "application/json"
    map   = "application/json"
    png   = "image/png"
    rsc   = "text/x-component"
    svg   = "image/svg+xml"
    txt   = "text/plain"
    webp  = "image/webp"
    woff  = "font/woff"
    woff2 = "font/woff2"
    xml   = "application/xml"
  }

  asset_files = fileset(local.assets_dir, "**")
  cache_files = fileset(local.cache_dir, "**")
}
