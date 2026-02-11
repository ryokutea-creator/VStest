# Config Panel Extension

A VS Code extension that provides a configuration panel with Japanese language support.

## Features

- **Configuration Panel**: Opens a webview panel to manage extension settings
- **Japanese Support**: Full bilingual support (English/Japanese)
- **Theme Settings**: Configure panel theme (Auto/Light/Dark)
- **Language Settings**: Switch between English and Japanese

## Usage

1. Open the command palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
2. Type "Open Config Panel" or "設定パネルを開く"
3. Configure your settings in the panel
4. Click "保存 / Save" to save your changes

## Settings

- `configPanel.language`: Display language (en/ja)
- `configPanel.theme`: Theme preference (auto/light/dark)

## Development

```bash
npm install
npm run compile
```

Press F5 to open a new VS Code window with the extension loaded.
