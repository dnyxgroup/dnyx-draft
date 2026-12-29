# Working with Draft on the web

## Local files and recovery

Open a local folder in a browser that supports the File System Access API. Choose links to enable explicit writes or independent copies to import only. Draft keeps edits in IndexedDB. Right-click a linked note and choose **Save to original** to write to disk. A changed original stops the save. Reopen the folder as a separate copy to compare. Browser permissions can expire. Unlinking keeps the draft.

The folder picker reads UTF-8 Markdown and text files, skips hidden entries and node_modules, and limits scans to 10,000 entries, 32 levels, 2,000 files, 20 MiB per file and 100 MiB total. A program can still modify a file between the final check and the write.

## Backup and protection

Use **Export → Export ZIP**. The ZIP contains readable files, assets and a Dnyx manifest. **Restore a Dnyx backup** imports that manifest into a new timestamped folder with fresh IDs. Restore reads the manifest, so edits to the extracted Markdown do not update the restored copy. Older ZIPs without a manifest can still be opened in the archive viewer. The combined manifest and asset limit is 128 MiB. Restore accepts archives up to 300 MiB.

Trash, comments, revisions, credentials and original file handles are excluded. The quick folder ZIP action also skips locked files. Use the full export dialog to opt into backing up encrypted notes. New locks package referenced attachments with the content. Legacy locks cannot recover attachments from ciphertext alone. Unlock and re-lock while the original assets are still available to upgrade.

Locking protects the current document payload. The folder name Secret Workspace alone provides no protection. Titles, metadata, old revisions, previously stored asset copies and external originals can remain readable. Unlocking writes decrypted data to local storage.

## Import, reading and output

Paste a GitHub repository, tree, blob or raw URL into GitHub Import. Use the optional reference field for a tag, commit or full branch name containing slashes. Choose a file up to 5 MiB. GitHub rate limits and the Contents API directory limit apply.

The first real heading or line names a new untitled note after a pause. Rename it manually to override. Middle-click a tab to close it. Use the outline to navigate, adjust depth and copy a Markdown list. The preview palette controls code contrast, math size and Mermaid theme and style. Remote Kroki diagrams require a separate send action. Use Print for selectable PDF text and rendered PDF for raster output.

Localized entry points use the existing language dictionaries, for example /fr, /hi and /pt-BR. They set the interface language and seed translated starter text only on a fresh workspace. Some controls remain in English.

## Optional sharing

Anyone with an editable snapshot URL can update the shared copy until expiry. The original is independent. Live rooms follow the document selected at creation. Guest edits require **Publish edits**. Closing the host dialog keeps the room active. Reopen it and select **Stop Live Share** to revoke access. Rooms expire after six hours.

Snapshot and live data are held in server memory. Restarts can end links early and multiple server instances do not share that state. Use a single instance for these features. Keep local backups.
