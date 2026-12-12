import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function hapticLight(): void {
  if (!isNativeApp()) return;
  void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}

export function hapticMedium(): void {
  if (!isNativeApp()) return;
  void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
}

export function hapticSuccess(): void {
  if (!isNativeApp()) return;
  void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
}

export function hapticWarning(): void {
  if (!isNativeApp()) return;
  void Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
}

export function initNativeShell(onAndroidBack: () => boolean): void {
  if (!isNativeApp()) return;
  void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  void StatusBar.setBackgroundColor({ color: '#3a6a58' }).catch(() => {});

  void CapApp.addListener('backButton', () => {
    const handled = onAndroidBack();
    if (!handled) {
      void CapApp.minimizeApp().catch(() => {});
    }
  });
}

/**
 * Exportiert den Spielstand (.json):
 * - Auf Android & iOS über das echte native Teilen-Menü (Schulcloud, AirDrop, Mail, Dateien)
 * - Im Desktop-/Webbrowser als klassischer Datei-Download
 */
export async function exportSaveFile(filename: string, jsonText: string): Promise<string> {
  if (isNativeApp()) {
    try {
      const written = await Filesystem.writeFile({
        path: filename,
        data: jsonText,
        directory: Directory.Cache,
        encoding: Encoding.UTF8
      });
      await Share.share({
        title: 'Matholia Spielstand',
        text: 'Mein Matholia-Spielstand für die Lehrkraft-Auswertung.',
        url: written.uri,
        dialogTitle: 'Spielstand teilen oder sichern'
      });
      return '✓ Teilen-Menü geöffnet – du kannst deine Datei jetzt sichern oder an deine Lehrkraft senden!';
    } catch {
      return 'Teilen abgebrochen – dein Spielstand bleibt sicher auf dem Gerät gespeichert.';
    }
  }

  const blob = new Blob([jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = filename;
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return '✓ Spielstand gespeichert – bereit für deine Lehrkraft oder als Backup!';
}
