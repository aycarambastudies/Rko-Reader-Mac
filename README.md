# Rko Reader for macOS

This is a standalone Tauri 2 source project for a personal Mac build. It includes the Rko Reader 2 interface, local Georgian and English fonts, JSZip 3.10.1 and StPageFlip 2.0.7. The Mac icon uses the existing acorn artwork. Keep your Windows project separate.

## Build from Windows

1. Extract the ZIP. Open the directory containing package.json, dist, src-tauri and .github.
2. In GitHub Desktop, choose File > New repository. Name it Rko-Reader-Mac. Create the repository in an empty location.
3. Choose Repository > Show in Explorer. Copy the contents of the extracted directory here, including .github and .gitignore. Leave .git alone. The file .github/workflows/macos.yml must sit at that exact path under the repository root.
4. Return to GitHub Desktop. Check the changes list for macos.yml and the files inside dist. Enter a summary, commit to the default branch and choose Publish repository. Keep it private. Review your GitHub Actions minutes and spending settings before starting a Mac job.
5. On GitHub.com, open the repository and choose Actions > Build Rko Reader for Mac > Run workflow. Select the default branch and run it.
6. When the workflow succeeds, open the completed run and download Rko-Reader-Mac from Artifacts. Extract that archive on your Mac. Open Rko-Reader.dmg and drag Rko Reader into Applications. The inner ZIP contains the same app as an alternative.
7. If the build fails, open the failed step for its error log. No public release is created.

## Build locally on a Mac

Install the Xcode command line tools, Rust with rustup, and Node.js 22 with npm. In Terminal, change to the directory containing this file. Run the following commands.

    npm ci
    npm run build:mac

The output folder contains the disk image and zipped app. For a local development run use npm run tauri dev.

## Before using it

The app targets macOS 12 or later. The build checks both arm64 and x86_64 slices, the local signature and the disk image. It uses ad-hoc signing. It has no verified Apple developer identity or notarization. macOS may block a downloaded copy. For distribution use Developer ID signing and notarization and check your rights to distribute the supplied fonts.

The new identifier app.rkoreader.desktop gives the Mac its own local storage. Keep it unchanged between Mac builds. Your Windows books, notes, annotations and settings are not part of this archive and do not sync. Start with a test EPUB. Check import, page turning, selection, cover saving, both interface languages, and reopening the book after quitting. Command + K opens search.

The native build and macOS WebKit rendering have not yet been tested on a Mac.
