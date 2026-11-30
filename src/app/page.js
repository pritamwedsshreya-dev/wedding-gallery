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
  Heart,
} from 'lucide-react';

// ==========================================
// 1. CUSTOMIZE YOUR STUDIO BRANDING HERE
// ==========================================
const STUDIO_BRANDING = {
  studioName: 'CHITRA BITAN',
  tagline: 'Fine Art Bengali Wedding Stories',
  // Paste a direct image URL for your logo, or leave empty "" for the Alta & Gold emblem
  logoUrl: '',
  websiteUrl: 'https://yourwebsite.com',
  instagramHandle: '@yourstudio',
  defaultEventTitle: 'PRITAM AND SHREYA',
  defaultEventSubtitle: 'Subho Bibaho • Kolkata',
  defaultEventDate: 'November 2026',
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
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#1F1A17]">
      {/* Bengali Tant Saree "Alta-Par" Top Border */}
      <div className="h-2 w-full bg-[#991B1B]" />
      <div className="h-1 w-full bg-[#D97706]" />

      {/* Sleek Glass Header */}
      <header className="sticky top-0 z-30 bg-[#FAF7F0]/90 backdrop-blur-md border-b border-[#D97706]/25">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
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
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#B91C1C] to-[#7F1D1D] border-2 border-[#D97706] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <span
                  className="text-[#FAF7F0] text-lg font-semibold tracking-wider"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {STUDIO_BRANDING.studioName.slice(0, 2)}
                </span>
              </div>
            )}

            <div>
              <span className="block text-sm sm:text-base font-bold tracking-[0.24em] text-[#881313]">
                {STUDIO_BRANDING.studioName}
              </span>
              <span className="block text-[10px] tracking-[0.2em] uppercase text-[#B45309] font-medium">
                {STUDIO_BRANDING.tagline}
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#881313] bg-[#FEF3C7] border border-[#D97706]/50 px-4 py-1.5 rounded-full shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{visiblePhotos.length} High-Res Photos</span>
          </div>
        </div>
      </header>

      {/* Editorial Hero Showcase */}
      <section className="relative overflow-hidden border-b border-[#D97706]/25">
        {/* Soft Cover Image Backdrop */}
        {coverPhoto && (
          <div className="absolute inset-0 z-0">
            <img
              src={coverPhoto}
              alt="Wedding Cover"
              className="w-full h-full object-cover object-center opacity-20 scale-105 blur-[2px]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F0]/70 via-[#FAF7F0]/85 to-[#FAF7F0]" />
          </div>
        )}

        <div className="relative z-10 max-w-4xl mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-16 text-center">
          {/* Bengali Alpona Diamond Divider */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#D97706]" />
            <span className="w-2.5 h-2.5 rotate-45 bg-[#B91C1C] ring-2 ring-[#D97706]/50" />
            <span className="text-xs uppercase tracking-[0.3em] font-semibold text-[#B45309]">
              {STUDIO_BRANDING.defaultEventDate}
            </span>
            <span className="w-2.5 h-2.5 rotate-45 bg-[#B91C1C] ring-2 ring-[#D97706]/50" />
            <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#D97706]" />
          </div>

          <h1
            className="text-5xl md:text-7xl font-medium text-[#881313] tracking-tight mb-3"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {galleryTitle}
          </h1>

          <p
            className="text-lg md:text-xl italic text-[#B45309] mb-5"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {STUDIO_BRANDING.defaultEventSubtitle}
          </p>

          <p className="text-xs sm:text-sm text-[#574940] max-w-md mx-auto leading-relaxed">
            Select a ceremony below to explore memories. Click any photo for full screen or
            download the original print-ready file.
          </p>

          {/* Sleek Ceremony Navigation Pills */}
          {!loading && !error && subFolders.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={() => {
                  setActiveTab('ALL');
                  setSelectedIndex(null);
                }}
                className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-200 border ${
                  activeTab === 'ALL'
                    ? 'bg-[#991B1B] text-[#FAF7F0] border-[#991B1B] shadow-lg shadow-[#991B1B]/25 scale-[1.02]'
                    : 'bg-white/80 text-[#574940] border-[#D97706]/35 hover:border-[#991B1B] hover:text-[#991B1B]'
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
                    className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-200 border inline-flex items-center gap-2 ${
                      isSelected
                        ? 'bg-[#991B1B] text-[#FAF7F0] border-[#991B1B] shadow-lg shadow-[#991B1B]/25 scale-[1.02]'
                        : 'bg-white/80 text-[#574940] border-[#D97706]/35 hover:border-[#991B1B] hover:text-[#991B1B]'
                    }`}
                  >
                    <span>{folder.name}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isSelected
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#FEF3C7] text-[#881313]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Main Masonry Gallery Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-12">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] bg-[#EFE7D6] animate-pulse rounded-xl border border-[#D97706]/20"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-16 px-6 bg-[#FEF2F2] border border-[#B91C1C]/30 rounded-xl max-w-lg mx-auto">
            <p className="text-sm font-semibold text-[#881313] mb-1">Unable to load gallery</p>
            <p className="text-xs text-[#991B1B]">{error}</p>
          </div>
        )}

        {!loading && !error && visiblePhotos.length === 0 && (
          <div className="text-center py-16 px-6 bg-[#F3EDE0] border border-[#D97706]/30 rounded-xl max-w-md mx-auto">
            <FolderOpen className="w-8 h-8 text-[#D97706] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#881313]">No photos in this ceremony folder yet</p>
          </div>
        )}

        {!loading && !error && visiblePhotos.length > 0 && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {visiblePhotos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative group break-inside-avoid overflow-hidden rounded-xl bg-white p-2 border border-[#D97706]/30 shadow-sm hover:shadow-2xl hover:border-[#991B1B]/60 transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedIndex(index)}
              >
                <div className="relative overflow-hidden rounded-lg">
                  <img
                    src={photo.gridSrc}
                    alt={photo.name}
                    loading="lazy"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />

                  {/* Ceremony Pill Badge */}
                  {activeTab === 'ALL' && photo.folderName !== 'Highlights' && (
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FAF7F0]/95 text-[#881313] border border-[#D97706]/50 shadow-sm">
                      {photo.folderName}
                    </span>
                  )}

                  {/* Sleek Hover Gradient & Download Button */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A0606]/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                    <span className="text-[#FAF7F0] text-xs truncate max-w-[70%] font-medium tracking-wide">
                      {photo.name}
                    </span>
                    <a
                      href={photo.downloadUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="p-2.5 bg-[#D97706] hover:bg-[#991B1B] text-white rounded-full shadow-lg transition-transform hover:scale-110"
                      title="Download Original High-Res"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Branded Bengali Tant Footer */}
      <footer className="bg-[#F3EDE0] border-t border-[#D97706]/30">
        <div className="max-w-7xl mx-auto py-12 px-6 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-[#991B1B]">
            <Heart className="w-3.5 h-3.5 fill-[#991B1B]" />
            <span className="tracking-[0.26em] uppercase text-xs font-bold">
              {STUDIO_BRANDING.studioName}
            </span>
            <Heart className="w-3.5 h-3.5 fill-[#991B1B]" />
          </div>
          <div className="flex items-center justify-center gap-4 text-xs text-[#574940]">
            <a
              href={STUDIO_BRANDING.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#991B1B] font-semibold inline-flex items-center gap-1"
            >
              Portfolio <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-[#D97706]">◆</span>
            <span className="font-semibold">{STUDIO_BRANDING.instagramHandle}</span>
          </div>
        </div>
        <div className="h-1 w-full bg-[#D97706]" />
        <div className="h-2 w-full bg-[#991B1B]" />
      </footer>

      {/* Fullscreen Lightbox Modal */}
      {selectedIndex !== null && visiblePhotos[selectedIndex] && (
        <div className="fixed inset-0 z-50 bg-[#140303]/95 backdrop-blur-md flex items-center justify-center p-4">
          {/* Top Bar */}
          <div className="absolute top-0 inset-x-0 p-4 sm:p-6 flex items-center justify-between text-[#FAF7F0] z-10">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-[#991B1B] border border-[#D97706]/60 text-[10px] uppercase tracking-widest font-bold">
                {visiblePhotos[selectedIndex].folderName}
              </span>
              <span className="text-xs tracking-widest uppercase text-[#FDE68A] hidden sm:inline">
                {selectedIndex + 1} / {visiblePhotos.length} — {visiblePhotos[selectedIndex].name}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={visiblePhotos[selectedIndex].downloadUrl}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#D97706] hover:bg-[#991B1B] text-white text-xs font-semibold rounded-full transition shadow-lg"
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
            className="absolute left-3 sm:left-6 p-3 text-[#FAF7F0] bg-[#991B1B]/80 hover:bg-[#991B1B] border border-[#D97706]/40 rounded-full transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Main Image */}
          <img
            src={visiblePhotos[selectedIndex].fullViewSrc}
            alt={visiblePhotos[selectedIndex].name}
            className="max-h-[82vh] max-w-[90vw] object-contain select-none rounded-md border border-[#D97706]/40 shadow-2xl"
          />

          {/* Next Button */}
          <button
            onClick={() => setSelectedIndex((selectedIndex + 1) % visiblePhotos.length)}
            className="absolute right-3 sm:right-6 p-3 text-[#FAF7F0] bg-[#991B1B]/80 hover:bg-[#991B1B] border border-[#D97706]/40 rounded-full transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
