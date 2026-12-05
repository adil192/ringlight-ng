# Ringlight NG <img src="src/icons/ringlight-symbolic.svg" width=24 height=24>

An extension for GNOME that illuminates the edges of your screen when using your webcam,
similar to macOS®'s [Edge Light](https://support.apple.com/en-us/125934) feature.

This is based on the code of the original [Ringlight](https://github.com/twigglits/ringlight) extension but:

- updated for the latest version of GNOME.
- with fewer lines of code.
- ported to Typescript for type-safety and reliability.
- uses GNOME's own `CameraMonitor` class instead of a custom process polling method. This is more efficient, but it may miss apps that bypass PipeWire.

## Install

[![Get it on the GNOME Extensions website](doc/get-it-on-ego-badge.svg)](https://extensions.gnome.org/extension/11735/ringlight-ng/)

## Build from source

Install `npm` (Node.js) then run these commands in a terminal:

```bash
# Download the source code
git clone https://github.com/adil192/ringlight-ng
cd ringlight-ng

# Build and install
make && make install
```

After logging out and back in,
enable the extension in [Extension Manager](https://flathub.org/en/apps/com.mattjakeman.ExtensionManager). Alternatively, run `gnome-extensions enable ringlight-ng@adilhanney.com` in a terminal.

Feel free to delete the source code after installation.

## License

This project is licensed under the GPL-3.0 License
(see the [LICENSE](https://github.com/adil192/ringlight-ng/blob/main/LICENSE) file for details)
except as specified below.

Credits:

- Initial implementation was based on the
  [Ringlight](https://github.com/twigglits/ringlight)
  extension, [GPL-3.0](https://github.com/twigglits/ringlight/blob/main/LICENSE).
- Color temperature handling was based on
  [Tanner Helland's pseudocode](https://tannerhelland.com/2012/09/18/convert-temperature-rgb-algorithm-code.html),
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

View the full source code on [GitHub](https://github.com/adil192/ringlight-ng).

This project is not affiliated with or endorsed by Apple, macOS, or the original Ringlight extension. macOS is a trademark of Apple Inc., registered in the U.S. and other countries and regions.
