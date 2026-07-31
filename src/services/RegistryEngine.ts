import { EcosystemPlugin, FileAssociation } from '../types/registry';

export class RegistryEngine {
  /**
   * Generates NSIS installer macros (!macro customInstall & !macro customUnInstall)
   * matching the exact pattern provided by the user.
   */
  static generateNSIS(plugins: EcosystemPlugin[], associations: FileAssociation[]): string {
    const installLines: string[] = [];
    const uninstallLines: string[] = [];

    installLines.push('!macro customInstall');
    uninstallLines.push('!macro customUnInstall');

    // Group associations by Plugin / ProgID
    const pluginMap = new Map<string, EcosystemPlugin>();
    plugins.forEach(p => pluginMap.set(p.id, p));

    // Process extensions
    associations.forEach(assoc => {
      const plugin = pluginMap.get(assoc.exeId);
      if (!plugin) return;

      const ext = assoc.extension.startsWith('.') ? assoc.extension : `.${assoc.extension}`;
      const isDefault = assoc.isDefaultExtension;

      installLines.push(`  ; --- ${ext} Uzantısı ${isDefault ? '(Varsayılan)' : ''} ---`);
      installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${ext}" "" "${plugin.progId}"`);
      installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${ext}" "Content Type" "${assoc.contentType}"`);

      if (assoc.hasShellNew && assoc.itemName) {
        installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${ext}\\ShellNew" "NullFile" ""`);
        installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${ext}\\ShellNew" "ItemName" "${assoc.itemName}"`);
        installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${ext}\\ShellNew" "IconPath" '"$INSTDIR\\${plugin.exeFileName}",${assoc.iconIndex}'`);
      }

      installLines.push('');
      uninstallLines.push(`  DeleteRegKey HKCU "Software\\Classes\\${ext}"`);
    });

    // Process ProgIDs for each plugin
    const processedProgIds = new Set<string>();
    plugins.forEach(plugin => {
      if (processedProgIds.has(plugin.progId)) return;
      processedProgIds.add(plugin.progId);

      installLines.push('  ; --- ProgID Tanımı ve Açma Komutu ---');
      installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${plugin.progId}" "" "${plugin.progIdTitle}"`);
      installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${plugin.progId}\\DefaultIcon" "" '"$INSTDIR\\${plugin.exeFileName}",0'`);
      installLines.push(`  WriteRegStr HKCU "Software\\Classes\\${plugin.progId}\\shell\\open\\command" "" '"$INSTDIR\\${plugin.exeFileName}" "%1"'`);
      installLines.push('');

      uninstallLines.push(`  DeleteRegKey HKCU "Software\\Classes\\${plugin.progId}"`);
    });

    // Shell refresh
    installLines.push("  ; --- Windows Explorer'ı yenile ---");
    installLines.push("  System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'");
    installLines.push('!macroend');

    uninstallLines.push("  System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'");
    uninstallLines.push('!macroend');

    return `${installLines.join('\n')}\n\n${uninstallLines.join('\n')}`;
  }

  /**
   * Generates Windows .reg script file content
   */
  static generateREG(plugins: EcosystemPlugin[], associations: FileAssociation[]): string {
    const lines: string[] = ['Windows Registry Editor Version 5.00', ''];

    const pluginMap = new Map<string, EcosystemPlugin>();
    plugins.forEach(p => pluginMap.set(p.id, p));

    associations.forEach(assoc => {
      const plugin = pluginMap.get(assoc.exeId);
      if (!plugin) return;

      const ext = assoc.extension.startsWith('.') ? assoc.extension : `.${assoc.extension}`;

      lines.push(`; --- File Association ${ext} ---`);
      lines.push(`[HKEY_CURRENT_USER\\Software\\Classes\\${ext}]`);
      lines.push(`@="${plugin.progId}"`);
      lines.push(`"Content Type"="${assoc.contentType}"`);
      lines.push('');

      if (assoc.hasShellNew && assoc.itemName) {
        lines.push(`[HKEY_CURRENT_USER\\Software\\Classes\\${ext}\\ShellNew]`);
        lines.push('"NullFile"=""');
        lines.push(`"ItemName"="${assoc.itemName}"`);
        lines.push(`"IconPath"="\\"C:\\\\Program Files\\\\DTAsistan\\\\${plugin.exeFileName}\\",${assoc.iconIndex}"`);
        lines.push('');
      }
    });

    const processedProgIds = new Set<string>();
    plugins.forEach(plugin => {
      if (processedProgIds.has(plugin.progId)) return;
      processedProgIds.add(plugin.progId);

      lines.push(`; --- ProgID Definition ${plugin.progId} ---`);
      lines.push(`[HKEY_CURRENT_USER\\Software\\Classes\\${plugin.progId}]`);
      lines.push(`@="${plugin.progIdTitle}"`);
      lines.push('');
      lines.push(`[HKEY_CURRENT_USER\\Software\\Classes\\${plugin.progId}\\DefaultIcon]`);
      lines.push(`@="\\"C:\\\\Program Files\\\\DTAsistan\\\\${plugin.exeFileName}\\",0"`);
      lines.push('');
      lines.push(`[HKEY_CURRENT_USER\\Software\\Classes\\${plugin.progId}\\shell\\open\\command]`);
      lines.push(`@="\\"C:\\\\Program Files\\\\DTAsistan\\\\${plugin.exeFileName}\\" \\"%1\\""`);
      lines.push('');
    });

    return lines.join('\n');
  }

  /**
   * Generates PowerShell commands to apply registry changes dynamically
   */
  static generatePowerShell(plugins: EcosystemPlugin[], associations: FileAssociation[]): string {
    const lines: string[] = ['# Kamu Asistan - Registry PowerShell Script', ''];
    const pluginMap = new Map<string, EcosystemPlugin>();
    plugins.forEach(p => pluginMap.set(p.id, p));

    associations.forEach(assoc => {
      const plugin = pluginMap.get(assoc.exeId);
      if (!plugin) return;

      const ext = assoc.extension.startsWith('.') ? assoc.extension : `.${assoc.extension}`;

      lines.push(`# Association: ${ext}`);
      lines.push(`New-Item -Path "HKCU:\\Software\\Classes\\${ext}" -Force | Out-Null`);
      lines.push(`Set-ItemProperty -Path "HKCU:\\Software\\Classes\\${ext}" -Name "(default)" -Value "${plugin.progId}"`);
      lines.push(`Set-ItemProperty -Path "HKCU:\\Software\\Classes\\${ext}" -Name "Content Type" -Value "${assoc.contentType}"`);

      if (assoc.hasShellNew && assoc.itemName) {
        lines.push(`New-Item -Path "HKCU:\\Software\\Classes\\${ext}\\ShellNew" -Force | Out-Null`);
        lines.push(`Set-ItemProperty -Path "HKCU:\\Software\\Classes\\${ext}\\ShellNew" -Name "NullFile" -Value ""`);
        lines.push(`Set-ItemProperty -Path "HKCU:\\Software\\Classes\\${ext}\\ShellNew" -Name "ItemName" -Value "${assoc.itemName}"`);
      }
      lines.push('');
    });

    plugins.forEach(plugin => {
      lines.push(`# ProgID: ${plugin.progId}`);
      lines.push(`New-Item -Path "HKCU:\\Software\\Classes\\${plugin.progId}\\shell\\open\\command" -Force | Out-Null`);
      lines.push(`Set-ItemProperty -Path "HKCU:\\Software\\Classes\\${plugin.progId}" -Name "(default)" -Value "${plugin.progIdTitle}"`);
      lines.push(`Set-ItemProperty -Path "HKCU:\\Software\\Classes\\${plugin.progId}\\shell\\open\\command" -Name "(default)" -Value '"C:\\Program Files\\DTAsistan\\${plugin.exeFileName}" "%1"'`);
      lines.push('');
    });

    lines.push('# Refresh Windows Shell');
    lines.push(`$code = '[DllImport("shell32.dll")] public static extern void SHChangeNotify(int wEventId, uint uFlags, IntPtr dwItem1, IntPtr dwItem2);'`);
    lines.push(`$type = Add-Type -MemberDefinition $code -Name "Win32SHNotify" -Namespace "Win32" -PassThru`);
    lines.push(`$type::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero)`);

    return lines.join('\n');
  }
}
