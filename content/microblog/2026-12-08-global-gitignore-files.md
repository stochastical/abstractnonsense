---
title: Global .gitignore files
date: 2026-12-08
tags: ["software-engineering"]
---

A very short note-to-self: It's possible to configure a global `.gitignore` file that applies across all git repositories on the filesystem.
This is probably abundantly obvious to many: after all, it's right there [in the documentation](https://git-scm.com/docs/gitignore)! And we all know how everyone RTFMs...

In any case, I'm finding this quite convenient as I don't like to "pollute" my `.gitignore` with IDE-specific files and folders (looking at you `.idea` and `.vscode`).
Of course, if you're working in a larger team and you _do_ want to synchronise such non-build configuration settings things, well, just `.gitignore` this advice!

