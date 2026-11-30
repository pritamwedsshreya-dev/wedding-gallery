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
  studioName: 'AURELIA STUDIO',
  tagline: 'Fine Art Wedding Stories',
  // Paste a direct image URL for your logo (PNG/SVG), or leave empty "" to use the built-in emblem
  logoUrl: '',
  websiteUrl: 'https://yourwebsite.com',
  instagramHandle: '@yourstudio',
  defaultEventTitle: 'Ananya & Kabir — Subho Bibaho',
  defaultEventDate: 'November 2026',
  // Preferred display order for sub-folders (any extra folders appear right after)
  preferredFolderOrder: ['Haldi', 'Wedding Night', 'Bidai', 'Reception'],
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
        // 1. Check for sub-folders (e.g., Haldi, Wedding Night, Bidai, Reception)
        const folderQuery = `'${rootFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
        const rawFolders = await fetchDriveItems(folderQuery);

        // Sort sub-folders according to preferred order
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

        // 2. Fetch images from root folder + all sub-folders
        const foldersToScan = [
          { id: rootFolderId, name: 'Highlights' },
          ...sortedFolders,
        ];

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

  // Filter photos based on selected sub-folder tab
  const visiblePhotos = useMemo(() => {
    if (activeTab === 'ALL') return photos;
    return photos.filter((photo) => photo.folderId === activeTab);
  }, [photos, activeTab]);

  // Keyboard navigation for Lightbox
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

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#1F1A17]">
      {/* Traditional Alta Red & Mustard Top Border Trim */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#881313] via-[#D97706] to-[#B91C1C]" />

      {/* Branded Studio Header */}
      <header className="border-b border-[#B91C1C]/15 bg-[#FAF7F0]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <a
            href={STUDIO_BRANDING.websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3.5 group"
          >
            {STUDIO_BRANDING.logoUrl ? (
              <img
                src={STUDIO_BRANDING.logoUrl}
                alt={STUDIO_BRANDING.studioName}
                className="h-11 w-auto object-contain"
              />
            ) : (
              /* Custom Alta Red & Mustard Studio Emblem */
              <div className="w-11 h-11 rounded-full bg-[#B91C1C] border-2 border-[#D97706] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <span
                  className="text-[#FAF7F0] text-lg font-semibold tracking-wider"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {STUDIO_BRANDING.studioName.slice(0, 2)}
                </span>
              </div>
            )}

            <div>
              <span className="block text-sm sm:text-base font-semibold tracking-[0.22em] text-[#881313]">
                {STUDIO_BRANDING.studioName}
              </span>
              <span className="block text-[10px] tracking-[0.18em] uppercase text-[#B45309] font-medium">
                {STUDIO_BRANDING.tagline}
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2 text-xs font-medium text-[#881313] bg-[#FEF3C7] border border-[#D97706]/40 px-3.5 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{visiblePhotos.length} Photos</span>
          </div>
        </div>
      </header>

      {/* Hero Cover Section */}
      <section className="relative py-14 md:py-20 px-6 text-center max-w-4xl mx-auto">
        {/* Decorative Mustard & Alta Divider Motif */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <span className="h-[1px] w-10 bg-[#D97706]" />
          <span className="w-2.5 h-2.5 rotate-45 bg-[#B91C1C] border border-[#D97706]" />
          <span className="text-xs uppercase tracking-[0.28em] font-semibold text-[#B45309]">
            {STUDIO_BRANDING.defaultEventDate}
          </span>
          <span className="w-2.5 h-2.5 rotate-45 bg-[#B91C1C] border border-[#D97706]" />
          <span className="h-[1px] w-10 bg-[#D97706]" />
        </div>

        <h1
          className="text-4xl md:text-6xl font-medium text-[#881313] tracking-tight mb-4"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {galleryTitle}
        </h1>

        <p className="text-sm text-[#574940] max-w-lg mx-auto leading-relaxed">
          Browse moments by ceremony below. Tap any photograph to view full screen, or
          download original high-resolution prints directly to your device.
        </p>

        {/* Sub-Folder Ceremony Tabs (Haldi, Wedding Night, Bidai, Reception, etc.) */}
        {!loading && !error && subFolders.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={() => {
                setActiveTab('ALL');
                setSelectedIndex(null);
              }}
              className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold transition-all border ${
                activeTab === 'ALL'
                  ? 'bg-[#B91C1C] text-[#FAF7F0] border-[#B91C1C] shadow-md shadow-[#B91C1C]/20'
                  : 'bg-[#F3EDE0] text-[#574940] border-[#D97706]/30 hover:border-[#B91C1C] hover:text-[#B91C1C]'
              }`}
            >
              All Moments ({photos.length})
            </button>

            {subFolders.map((folder) => {
              const count = photos.filter((p) => p.folderId === folder.id).length;
              const isSelected = activeTab === folder.id;
              return (
                <button
                  key={folder.id}
                  onClick={() => {
                    setActiveTab(folder.id);
                    setSelectedIndex(null);
                  }}
                  className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold transition-all border inline-flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#B91C1C] text-[#FAF7F0] border-[#B91C1C] shadow-md shadow-[#B91C1C]/20'
                      : 'bg-[#F3EDE0] text-[#574940] border-[#D97706]/30 hover:border-[#B91C1C] hover:text-[#B91C1C]'
                  }`}
                >
                  <span>{folder.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#FAF7F0] text-[#881313]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Main Gallery Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pb-20">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] bg-[#EFE7D6] animate-pulse rounded-md border border-[#D97706]/20"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-16 px-6 bg-[#FEF2F2] border border-[#B91C1C]/30 rounded-lg max-w-lg mx-auto">
            <p className="text-sm font-semibold text-[#881313] mb-1">Unable to load gallery</p>
            <p className="text-xs text-[#991B1B]">{error}</p>
          </div>
        )}

        {!loading && !error && visiblePhotos.length === 0 && (
          <div className="text-center py-16 px-6 bg-[#F3EDE0] border border-[#D97706]/30 rounded-lg max-w-md mx-auto">
            <FolderOpen className="w-8 h-8 text-[#D97706] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#881313]">No photos in this folder yet</p>
          </div>
        )}

        {!loading && !error && visiblePhotos.length > 0 && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {visiblePhotos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative group break-inside-avoid overflow-hidden rounded-md bg-[#F3EDE0] border border-[#D97706]/25 shadow-sm hover:shadow-xl hover:border-[#B91C1C]/50 transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedIndex(index)}
              >
                <img
                  src={photo.gridSrc}
                  alt={photo.name}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />

                {/* Sub-folder Ceremony Tag (visible on All Moments view) */}
                {activeTab === 'ALL' && photo.folderName !== 'Highlights' && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#FAF7F0]/90 text-[#881313] border border-[#D97706]/40 backdrop-blur-sm">
                    {photo.folderName}
                  </span>
                )}

                {/* Hover Overlay with Alta Red & Mustard Download Button */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A0808]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                  <span className="text-[#FAF7F0] text-xs truncate max-w-[70%] font-medium">
                    {photo.name}
                  </span>
                  <a
                    href={photo.downloadUrl}
                    onClick={(e) => e.stopPropagation()}
                    className="p-2.5 bg-[#D97706] hover:bg-[#B91C1C] text-white rounded-full shadow-lg transition-colors"
                    title="Download Original High-Res"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Branded Footer with Alta Red Trim */}
      <footer className="border-t-2 border-[#B91C1C]/20 bg-[#F3EDE0] py-10 px-6 text-center text-xs text-[#574940] space-y-2.5">
        <p className="tracking-[0.24em] uppercase font-semibold text-[#881313]">
          {STUDIO_BRANDING.studioName}
        </p>
        <div className="flex items-center justify-center gap-4">
          <a
            href={STUDIO_BRANDING.websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#B91C1C] font-medium inline-flex items-center gap-1"
          >
            Portfolio <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-[#D97706]">◆</span>
          <span className="font-medium">{STUDIO_BRANDING.instagramHandle}</span>
        </div>
      </footer>

      {/* Fullscreen Lightbox Modal */}
      {selectedIndex !== null && visiblePhotos[selectedIndex] && (
        <div className="fixed inset-0 z-50 bg-[#1A0505]/95 backdrop-blur-md flex items-center justify-center p-4">
          {/* Top Bar */}
          <div className="absolute top-0 inset-x-0 p-4 sm:p-6 flex items-center justify-between text-[#FAF7F0] z-10">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded bg-[#B91C1C] text-[10px] uppercase tracking-widest font-semibold">
                {visiblePhotos[selectedIndex].folderName}
              </span>
              <span className="text-xs tracking-widest uppercase text-[#FDE68A]">
                {selectedIndex + 1} / {visiblePhotos.length} — {visiblePhotos[selectedIndex].name}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={visiblePhotos[selectedIndex].downloadUrl}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#D97706] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded-full transition shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                Download Original
              </a>
              <button
                onClick={() => setSelectedIndex(null)}
                className="p-2 text-[#FAF7F0]/80 hover:text-white rounded-full hover:bg-white/10 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Prev Button */}
          <button
            onClick={() =>
              setSelectedIndex(
                (selectedIndex - 1 + visiblePhotos.length) % visiblePhotos.length
              )
            }
            className="absolute left-3 sm:left-6 p-3 text-[#FAF7F0] bg-[#B91C1C]/70 hover:bg-[#B91C1C] rounded-full transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Main Image */}
          <img
            src={visiblePhotos[selectedIndex].fullViewSrc}
            alt={visiblePhotos[selectedIndex].name}
            className="max-h-[82vh] max-w-[90vw] object-contain select-none rounded-sm border border-[#D97706]/30"
          />

          {/* Next Button */}
          <button
            onClick={() => setSelectedIndex((selectedIndex + 1) % visiblePhotos.length)}
            className="absolute right-3 sm:right-6 p-3 text-[#FAF7F0] bg-[#B91C1C]/70 hover:bg-[#B91C1C] rounded-full transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}