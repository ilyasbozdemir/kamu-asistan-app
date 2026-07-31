export interface GitHubReleaseInfo {
  tagName: string;
  name: string;
  publishedAt: string;
  body: string;
  assetUrl?: string;
  assetName?: string;
  assetSizeMb?: number;
  htmlUrl: string;
}

export class GitHubService {
  /**
   * Fetches the latest release from GitHub API for a given owner & repo.
   */
  static async fetchLatestRelease(owner: string, repo: string): Promise<GitHubReleaseInfo | null> {
    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases/latest`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      
      // Find .exe setup asset if available
      const exeAsset = data.assets?.find((asset: any) => 
        asset.name.endsWith('.exe') || asset.content_type?.includes('msdos-program') || asset.name.includes('setup')
      );

      const sizeMb = exeAsset ? Math.round((exeAsset.size / 1024 / 1024) * 10) / 10 : 35;

      return {
        tagName: data.tag_name || 'v1.0.0',
        name: data.name || data.tag_name,
        publishedAt: data.published_at ? new Date(data.published_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        body: data.body || 'Kamu Asistan Ekosistem Güncellemesi.',
        assetUrl: exeAsset?.browser_download_url || data.html_url,
        assetName: exeAsset?.name || `${repo}-setup.exe`,
        assetSizeMb: sizeMb,
        htmlUrl: data.html_url,
      };
    } catch (error) {
      console.warn(`[GitHubService] Could not fetch release for ${owner}/${repo}:`, error);
      return null;
    }
  }
}
