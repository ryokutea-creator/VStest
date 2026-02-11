import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    console.log('Config Panel extension is now active');

    let disposable = vscode.commands.registerCommand('config-panel.openPanel', () => {
        ConfigPanel.createOrShow(context.extensionUri);
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}

class ConfigPanel {
    public static currentPanel: ConfigPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];

    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        // If we already have a panel, show it.
        if (ConfigPanel.currentPanel) {
            ConfigPanel.currentPanel._panel.reveal(column);
            return;
        }

        // Otherwise, create a new panel.
        const panel = vscode.window.createWebviewPanel(
            'configPanel',
            'Config Panel',
            column || vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [extensionUri]
            }
        );

        ConfigPanel.currentPanel = new ConfigPanel(panel, extensionUri);
    }

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this._panel = panel;
        this._extensionUri = extensionUri;

        // Set the webview's initial html content
        this._update();

        // Listen for when the panel is disposed
        // This happens when the user closes the panel or when the panel is closed programmatically
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        // Handle messages from the webview
        this._panel.webview.onDidReceiveMessage(
            message => {
                switch (message.command) {
                    case 'saveConfig':
                        this._saveConfiguration(message.data);
                        return;
                    case 'loadConfig':
                        this._sendConfiguration();
                        return;
                }
            },
            null,
            this._disposables
        );
    }

    private _saveConfiguration(data: any) {
        const config = vscode.workspace.getConfiguration('configPanel');

        if (data.language) {
            config.update('language', data.language, vscode.ConfigurationTarget.Global);
        }
        if (data.theme) {
            config.update('theme', data.theme, vscode.ConfigurationTarget.Global);
        }

        vscode.window.showInformationMessage('設定を保存しました / Configuration saved');
    }

    private _sendConfiguration() {
        const config = vscode.workspace.getConfiguration('configPanel');

        this._panel.webview.postMessage({
            command: 'configData',
            data: {
                language: config.get('language', 'en'),
                theme: config.get('theme', 'auto')
            }
        });
    }

    public dispose() {
        ConfigPanel.currentPanel = undefined;

        // Clean up our resources
        this._panel.dispose();

        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }

    private _update() {
        const webview = this._panel.webview;
        this._panel.title = 'Config Panel';
        this._panel.webview.html = this._getHtmlForWebview(webview);
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const config = vscode.workspace.getConfiguration('configPanel');
        const currentLanguage = config.get('language', 'en');
        const currentTheme = config.get('theme', 'auto');

        return `<!DOCTYPE html>
        <html lang="ja">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Config Panel</title>
            <style>
                body {
                    padding: 20px;
                    font-family: var(--vscode-font-family);
                    color: var(--vscode-foreground);
                    background-color: var(--vscode-editor-background);
                }
                .config-section {
                    margin-bottom: 30px;
                    padding: 20px;
                    background-color: var(--vscode-editor-inactiveSelectionBackground);
                    border-radius: 5px;
                }
                h1 {
                    color: var(--vscode-foreground);
                    border-bottom: 2px solid var(--vscode-panel-border);
                    padding-bottom: 10px;
                }
                h2 {
                    color: var(--vscode-foreground);
                    margin-top: 0;
                }
                label {
                    display: block;
                    margin-bottom: 10px;
                    font-weight: bold;
                }
                select, input {
                    width: 100%;
                    padding: 8px;
                    margin-top: 5px;
                    background-color: var(--vscode-input-background);
                    color: var(--vscode-input-foreground);
                    border: 1px solid var(--vscode-input-border);
                    border-radius: 3px;
                }
                button {
                    margin-top: 20px;
                    padding: 10px 20px;
                    background-color: var(--vscode-button-background);
                    color: var(--vscode-button-foreground);
                    border: none;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 14px;
                }
                button:hover {
                    background-color: var(--vscode-button-hoverBackground);
                }
                .description {
                    font-size: 12px;
                    color: var(--vscode-descriptionForeground);
                    margin-top: 5px;
                }
            </style>
        </head>
        <body>
            <h1 id="title">設定パネル / Config Panel</h1>

            <div class="config-section">
                <h2 id="language-heading">言語設定 / Language Settings</h2>
                <label for="language">
                    <span id="language-label">表示言語 / Display Language:</span>
                    <select id="language">
                        <option value="en" ${currentLanguage === 'en' ? 'selected' : ''}>English</option>
                        <option value="ja" ${currentLanguage === 'ja' ? 'selected' : ''}>日本語 (Japanese)</option>
                    </select>
                    <div class="description" id="language-desc">パネルの表示言語を選択 / Select the display language for the panel</div>
                </label>
            </div>

            <div class="config-section">
                <h2 id="theme-heading">テーマ設定 / Theme Settings</h2>
                <label for="theme">
                    <span id="theme-label">テーマ / Theme:</span>
                    <select id="theme">
                        <option value="auto" ${currentTheme === 'auto' ? 'selected' : ''}>Auto (自動)</option>
                        <option value="light" ${currentTheme === 'light' ? 'selected' : ''}>Light (ライト)</option>
                        <option value="dark" ${currentTheme === 'dark' ? 'selected' : ''}>Dark (ダーク)</option>
                    </select>
                    <div class="description" id="theme-desc">パネルのテーマを選択 / Select the theme for the panel</div>
                </label>
            </div>

            <button id="saveButton">保存 / Save</button>

            <script>
                const vscode = acquireVsCodeApi();

                // Load current configuration
                window.addEventListener('message', event => {
                    const message = event.data;
                    if (message.command === 'configData') {
                        document.getElementById('language').value = message.data.language;
                        document.getElementById('theme').value = message.data.theme;
                    }
                });

                // Request current configuration on load
                vscode.postMessage({ command: 'loadConfig' });

                // Save button handler
                document.getElementById('saveButton').addEventListener('click', () => {
                    const language = document.getElementById('language').value;
                    const theme = document.getElementById('theme').value;

                    vscode.postMessage({
                        command: 'saveConfig',
                        data: {
                            language: language,
                            theme: theme
                        }
                    });
                });
            </script>
        </body>
        </html>`;
    }
}
