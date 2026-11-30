'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Sparkles,
  FolderOpen,
  ArrowLeft,
  ArrowUp,
} from 'lucide-react';


// ==========================================
// 1. CUSTOMIZE YOUR STUDIO BRANDING HERE
// ==========================================
const STUDIO_BRANDING = {
  studioName: 'CHITRA BITAN',
  tagline: 'Fine Art Bengali Wedding Stories',
  logoUrl: '/logo red.png',
  websiteUrl: 'https://debabratamanna.pixieset.com',
  instagramHandle: '@chitrabitan',
  defaultEventTitle: 'Pritam & Shreya',
  defaultEventSubtitle: 'Subho Bibaho • Kolkata',
  defaultEventDate: '26/11/2026',
  preferredFolderOrder: ['Pre Wedding', 'Pre Wdding', 'Haldi', 'Wedding Night', 'Bidai', 'Reception'],

  // Optional: Paste a Google Drive Photo File ID (or full image URL) for each
  // ceremony card on "All Moments". Match your folder name (case-insensitive).
  // Leave blank "" to automatically use the first photo in that folder.
  categoryHeroPhotos: {
    'pre wedding': '',
    'pre wdding': '',
    'haldi': '1hssZmYkl9RJzDhAbUaKLubHT1oj0Gc6I',
    'wedding night': '1p28hjc_MS5psXb1hO7EfuX0fQTa07I_U',
    'bidai': '14GngAzctC9CQN_AwRj1LaU4DqxWQG9IP',
    'reception': '1U_tyhgFFPFJ6gOQ2hjJrSmrJsD33_m_z',
  },
};

function resolveHeroImageUrl(customValue, fallbackPhoto) {
  const trimmed = (customValue || '').trim();
  if (!trimmed) {
    return fallbackPhoto?.fullViewSrc || fallbackPhoto?.gridSrc || null;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  // Treat any other string as a Google Drive File ID
  return `https://drive.google.com/thumbnail?id=${trimmed}&sz=w1600`;
}

export default function WeddingGalleryPage() {
  const [photos, setPhotos] = useState([]);
  const [subFolders, setSubFolders] = useState([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [galleryTitle, setGalleryTitle] = useState(STUDIO_BRANDING.defaultEventTitle);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rootFolderId = params.get('folder') || process.env.NEXT_PUBLIC_DEFAULT_FOLDER_ID;
    const customTitle = params.get('title');

    if (customTitle) setGalleryTitle(customTitle);

    if (!rootFolderId) {
      setError('No Google Drive folder ID configured.');
      setLoading(false);
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

    async function fetchDriveItems(query) {
      const encodedQuery = encodeURIComponent(query);
      const fields = encodeURIComponent('files(id, name, mimeType)');
      const url = `https://www.googleapis.com/drive/v3/files?q=${encodedQuery}&fields=${fields}&pageSize=1000&orderBy=name&key=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || 'Failed to read Google Drive folder');
      }
      return data.files || [];
    }

    async function loadGallery() {
      try {
        const folderQuery = `'${rootFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
        const rawFolders = await fetchDriveItems(folderQuery);

        const sortedFolders = [...rawFolders].sort((a, b) => {
          const idxA = STUDIO_BRANDING.preferredFolderOrder.findIndex(
            (name) => name.toLowerCase() === a.name.toLowerCase()
          );
          const idxB = STUDIO_BRANDING.preferredFolderOrder.findIndex(
            (name) => name.toLowerCase() === b.name.toLowerCase()
          );
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return a.name.localeCompare(b.name);
        });

        setSubFolders(sortedFolders);

        const foldersToScan = [{ id: rootFolderId, name: 'Highlights' }, ...sortedFolders];

        const imageBatches = await Promise.all(
          foldersToScan.map(async (folder) => {
            const imgQuery = `'${folder.id}' in parents and mimeType contains 'image/' and trashed = false`;
            const files = await fetchDriveItems(imgQuery);
            return files.map((file) => ({
              id: file.id,
              name: file.name,
              folderId: folder.id,
              folderName: folder.name,
              gridSrc: `https://drive.google.com/thumbnail?id=${file.id}&sz=w1000`,
              fullViewSrc: `https://drive.google.com/thumbnail?id=${file.id}&sz=w2400`,
              downloadUrl: `https://drive.google.com/uc?export=download&id=${file.id}`,
            }));
          })
        );

        setPhotos(imageBatches.flat());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadGallery();
  }, []);

  const categoryCards = useMemo(() => {
    const heroMap = Object.fromEntries(
      Object.entries(STUDIO_BRANDING.categoryHeroPhotos || {}).map(([k, v]) => [
        k.toLowerCase(),
        v,
      ])
    );

    return subFolders.map((folder) => {
      const folderPhotos = photos.filter((p) => p.folderId === folder.id);
      const customHero = heroMap[folder.name.toLowerCase()];
      return {
        id: folder.id,
        name: folder.name,
        count: folderPhotos.length,
        coverSrc: resolveHeroImageUrl(customHero, folderPhotos[0]),
      };
    });
  }, [subFolders, photos]);

  const showCategoryCards = activeTab === 'ALL' && categoryCards.length > 0;

  const activeFolderName = useMemo(() => {
    if (activeTab === 'ALL') return 'All Moments';
    return subFolders.find((f) => f.id === activeTab)?.name || 'Ceremony';
  }, [activeTab, subFolders]);

  const visiblePhotos = useMemo(() => {
    if (activeTab === 'ALL') return photos;
    return photos.filter((photo) => photo.folderId === activeTab);
  }, [photos, activeTab]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % visiblePhotos.length);
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + visiblePhotos.length) % visiblePhotos.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, visiblePhotos.length]);

  const goBackToAll = () => {
    setActiveTab('ALL');
    setSelectedIndex(null);
  };

  const coverPhoto = photos[0]?.fullViewSrc;

  return (
    <div>
      {/* Bengali Tant Saree "Alta-Par" Top Trim */}
      <div className="alta-bar" />
      <div className="mustard-bar" />

      {/* Header */}
      <header className="studio-header">
        <div className="header-inner">
          <a
            href={STUDIO_BRANDING.websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="brand-link"
          >
            {STUDIO_BRANDING.logoUrl ? (
              <img
                src={STUDIO_BRANDING.logoUrl}
                alt={STUDIO_BRANDING.studioName}
                className="brand-logo-img"
              />
            ) : (
              <div className="brand-emblem">
                {STUDIO_BRANDING.studioName.slice(0, 2)}
              </div>
            )}

            <div>
              <span className="brand-title">{STUDIO_BRANDING.studioName}</span>
              <span className="brand-tagline">{STUDIO_BRANDING.tagline}</span>
            </div>
          </a>

          <div className="photo-count-pill">
            <Sparkles size={14} color="#D97706" />
            <span>
              {showCategoryCards
                ? `${categoryCards.length} Ceremonies • ${photos.length} Photos`
                : `${visiblePhotos.length} High-Res Photos`}
            </span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        {coverPhoto && (
          <>
            <img src={coverPhoto} alt="Cover" className="hero-backdrop" />
            <div className="hero-gradient" />
          </>
        )}

        <div className="hero-content">
          <div className="alpona-divider">
            <span className="divider-line" />
            <span className="divider-diamond" />
            <span className="event-date">{STUDIO_BRANDING.defaultEventDate}</span>
            <span className="divider-diamond" />
            <span className="divider-line" />
          </div>

          <h1 className="couple-title">{galleryTitle}</h1>
          <p className="event-subtitle">{STUDIO_BRANDING.defaultEventSubtitle}</p>
          <p className="hero-desc">
            {showCategoryCards
              ? 'Choose a ceremony card below to open its full gallery, or click any photo to view full screen and download.'
              : 'Click any photo for full screen or download the original print-ready file.'}
          </p>

          {/* Ceremony Sub-Folder Tabs */}
          {!loading && !error && subFolders.length > 0 && (
            <div className="tabs-bar">
              <button
                onClick={goBackToAll}
                className={`tab-btn ${activeTab === 'ALL' ? 'active' : ''}`}
              >
                <span>All Moments</span>
                <span className="tab-badge">{photos.length}</span>
              </button>

              {subFolders.map((folder) => {
                const count = photos.filter((p) => p.folderId === folder.id).length;
                return (
                  <button
                    key={folder.id}
                    onClick={() => {
                      setActiveTab(folder.id);
                      setSelectedIndex(null);
                    }}
                    className={`tab-btn ${activeTab === folder.id ? 'active' : ''}`}
                  >
                    <span>{folder.name}</span>
                    <span className="tab-badge">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Main Gallery */}
      <main className="gallery-main">
        {loading && <p style={{ textAlign: 'center', color: '#881313' }}>Loading memories...</p>}

        {error && (
          <p style={{ textAlign: 'center', color: '#991B1B', fontWeight: 600 }}>{error}</p>
        )}

        {/* Category Hero Cards View (Default on All Moments) */}
        {!loading && !error && showCategoryCards && (
          <div className="category-cards-grid">
            {categoryCards.map((card) => (
              <div
                key={card.id}
                className="category-card"
                onClick={() => {
                  setActiveTab(card.id);
                  setSelectedIndex(null);
                }}
              >
                {card.coverSrc ? (
                  <img
                    src={card.coverSrc}
                    alt={card.name}
                    loading="lazy"
                    className="category-card-img"
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FolderOpen size={36} color="#D97706" />
                  </div>
                )}

                <div className="category-card-scrim">
                  <span className="category-card-count">{card.count} Photos</span>
                  <h2 className="category-card-title">{card.name}</h2>
                  <span className="category-card-cta">Open Ceremony →</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Back to All Toolbar when viewing a specific ceremony */}
        {!loading && !error && !showCategoryCards && (
          <div className="ceremony-toolbar">
            <button onClick={goBackToAll} className="back-to-all-btn">
              <ArrowLeft size={14} />
              <span>Back to All Ceremonies</span>
            </button>

            <h2 className="active-ceremony-heading">{activeFolderName}</h2>
          </div>
        )}

        {/* Photos Grid View */}
        {!loading && !error && !showCategoryCards && visiblePhotos.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#881313' }}>
            <FolderOpen size={32} color="#D97706" style={{ margin: '0 auto 8px' }} />
            <p>No photos in this folder yet</p>
          </div>
        )}

        {!loading && !error && !showCategoryCards && visiblePhotos.length > 0 && (
          <>
            <div className="masonry-grid">
              {visiblePhotos.map((photo, index) => (
                <div
                  key={photo.id}
                  className="photo-card"
                  onClick={() => setSelectedIndex(index)}
                >
                  <div className="photo-inner">
                    <img
                      src={photo.gridSrc}
                      alt={photo.name}
                      loading="lazy"
                      className="photo-img"
                    />

                    <div className="photo-overlay">
                      <span className="photo-name">{photo.name}</span>
                      <a
                        href={photo.downloadUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="download-circle"
                        title="Download Original High-Res"
                      >
                        <Download size={16} />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Navigation Bar at the End of the Photos */}
            <div className="bottom-nav-bar">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="back-to-top-btn"
              >
                <ArrowUp size={14} />
                <span>Back to Top</span>
              </button>

              <button
                onClick={() => {
                  goBackToAll();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="back-to-all-btn"
              >
                <ArrowLeft size={14} />
                <span>Back to All Ceremonies</span>
              </button>
            </div>
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="studio-footer">
        <p className="footer-studio">♦ {STUDIO_BRANDING.studioName} ♦</p>
        <div className="footer-links">
          <a href={STUDIO_BRANDING.websiteUrl} target="_blank" rel="noreferrer">
            Portfolio <ExternalLink size={12} style={{ display: 'inline' }} />
          </a>
          <span style={{ color: '#D97706' }}>◆</span>
          <span>{STUDIO_BRANDING.instagramHandle}</span>
        </div>
      </footer>
      <div className="mustard-bar" />
      <div className="alta-bar" />

      {/* Fullscreen Lightbox */}
      {selectedIndex !== null && visiblePhotos[selectedIndex] && (
        <div className="lightbox-backdrop">
          <div className="lightbox-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span className="lightbox-badge">
                {visiblePhotos[selectedIndex].folderName}
              </span>
              <span style={{ fontSize: '12px', color: '#FDE68A' }}>
                {selectedIndex + 1} / {visiblePhotos.length}
              </span>
            </div>

            <div className="lightbox-actions">
              <a
                href={visiblePhotos[selectedIndex].downloadUrl}
                className="lightbox-download-btn"
              >
                <Download size={15} />
                <span>Download Original</span>
              </a>
              <button
                onClick={() => setSelectedIndex(null)}
                className="lightbox-icon-btn"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <button
            onClick={() =>
              setSelectedIndex(
                (selectedIndex - 1 + visiblePhotos.length) % visiblePhotos.length
              )
            }
            className="lightbox-icon-btn lightbox-prev"
          >
            <ChevronLeft size={22} />
          </button>

          <img
            src={visiblePhotos[selectedIndex].fullViewSrc}
            alt={visiblePhotos[selectedIndex].name}
            className="lightbox-img"
          />

          <button
            onClick={() => setSelectedIndex((selectedIndex + 1) % visiblePhotos.length)}
            className="lightbox-icon-btn lightbox-next"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </div>
  );
}
