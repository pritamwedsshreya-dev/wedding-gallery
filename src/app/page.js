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
} from 'lucide-react';

// ==========================================
// 1. CUSTOMIZE YOUR STUDIO BRANDING HERE
// ==========================================
const STUDIO_BRANDING = {
  studioName: 'CHITRA BITAN',
  tagline: 'Bengali Wedding Stories',
  // Paste a direct image URL for your logo, or leave empty "" for the Alta & Gold emblem
  logoUrl: '/logo red.png',
  websiteUrl: 'https://debabratamanna.pixieset.com',
  instagramHandle: '@chitrabitan',
  defaultEventTitle: 'PRITAM AND SHREYA',
  defaultEventSubtitle: 'Subho Bibaho • Kolkata',
  defaultEventDate: '26/11/2026',
  preferredFolderOrder: ['Pre Wedding', 'Pre Wdding', 'Haldi', 'Wedding Night', 'Bidai', 'Reception'],
};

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
            <span>{visiblePhotos.length} High-Res Photos</span>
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
            Select a ceremony below to explore memories. Click any photo for full screen or
            download the original print-ready file.
          </p>

          {/* Ceremony Sub-Folder Tabs */}
          {!loading && !error && subFolders.length > 0 && (
            <div className="tabs-bar">
              <button
                onClick={() => {
                  setActiveTab('ALL');
                  setSelectedIndex(null);
                }}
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

        {!loading && !error && visiblePhotos.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#881313' }}>
            <FolderOpen size={32} color="#D97706" style={{ margin: '0 auto 8px' }} />
            <p>No photos in this folder yet</p>
          </div>
        )}

        {!loading && !error && visiblePhotos.length > 0 && (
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

                  {activeTab === 'ALL' && photo.folderName !== 'Highlights' && (
                    <span className="ceremony-tag">{photo.folderName}</span>
                  )}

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
