"use client";

import React, { useState, useEffect } from "react";
import { Search, Filter, Eye, Trash2, Star, Loader2, Check } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/store/store";
import { fetchListings, deleteListing, toggleBoostListing, Listing } from "@/app/store/slices/listingsSlice";
import { fetchCategories } from "@/app/store/slices/categoriesSlice";
import { useAlert } from "@/app/context/AlertContext";
import ErrorState from "@/app/components/ErrorState";
import Pagination from "@/app/components/Pagination";
import ListingDetailsModal from "@/app/components/ListingDetailsModal";

export default function ListingsPage() {
  const dispatch = useAppDispatch();
  const { items: listings, loading } = useAppSelector((state) => state.listings);
  const { items: categories } = useAppSelector((state) => state.categories);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const { showAlert, showConfirm } = useAlert();

  useEffect(() => {
    dispatch(fetchListings());
  }, [dispatch]);

  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  const categoryNameById = React.useMemo(() => {
    const map: Record<string, string> = {};
    categories.forEach((c) => {
      if (c.id) map[c.id] = c.name;
    });
    return map;
  }, [categories]);

  const resolveCategoryName = (raw?: string) => {
    if (!raw) return "Other";
    return categoryNameById[raw] || raw;
  };

  const categoryFilterOptions = React.useMemo(() => {
    const names = categories.map((c) => c.name).filter(Boolean);
    return names.length > 0 ? ["All", ...names] : ["All", "Other"];
  }, [categories]);

  const handleDeleteListing = async (productId: string) => {
    showConfirm(
      "Are you sure you want to delete this listing? This action cannot be undone.",
      () => {
        dispatch(deleteListing(productId));
        showAlert("Listing deleted successfully.", "success");
      },
      "Delete Listing"
    );
  };

  const handleToggleBoost = (productId: string, boosted: boolean) => {
    const actionText = boosted ? "remove boost from" : "boost";
    showConfirm(
      `Are you sure you want to ${actionText} this listing?`,
      () => {
        dispatch(toggleBoostListing({ id: productId, boosted }));
        showAlert(`Listing ${boosted ? "unboosted" : "boosted"} successfully.`, "success");
      },
      "Boost Status"
    );
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [boostFilter, setBoostFilter] = useState("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredListings = listings.filter((item: Listing) => {
    const resolvedCategory = resolveCategoryName(item.category);
    const matchesSearch =
      item.item?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.seller?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resolvedCategory.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCategory = categoryFilter === "All" || resolvedCategory.toLowerCase() === categoryFilter.toLowerCase();
    const matchesStatus = statusFilter === "All" || item.status?.toLowerCase() === statusFilter.toLowerCase();
    const matchesBoost = boostFilter === "All" || (boostFilter === "Boosted" ? item.boosted : !item.boosted);

    return matchesSearch && matchesCategory && matchesStatus && matchesBoost;
  });

  // Reset to page 1 when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, statusFilter, boostFilter]);

  const totalPages = Math.ceil(filteredListings.length / rowsPerPage);
  const paginatedListings = filteredListings.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const { error } = useAppSelector((state) => state.listings);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-accent-fg" size={40} />
      </div>
    );
  }
  if (error) {
    return <ErrorState message={error} onRetry={() => dispatch(fetchListings())} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-zinc-50 text-2xl sm:text-[28px] font-semibold tracking-tight leading-tight">Listings Management</h1>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input
            type="text"
            placeholder="Search listings by item, seller, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface border border-white/5 rounded-xl py-3 pl-12 pr-4 text-zinc-300 focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Interactive Filter Dropdown Popover */}
        <div className="relative">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`flex items-center gap-2 bg-surface border px-4 py-3 rounded-xl text-zinc-300 hover:bg-white/5 transition-colors cursor-pointer ${
              isFilterOpen || categoryFilter !== "All" || statusFilter !== "All" || boostFilter !== "All"
                ? "border-accent text-white"
                : "border-white/5"
            }`}
          >
            <Filter size={18} />
            <span className="font-medium">Filter</span>
            {(categoryFilter !== "All" || statusFilter !== "All" || boostFilter !== "All") && (
              <span className="w-2 h-2 rounded-full bg-accent" />
            )}
          </button>

          {isFilterOpen && (
            <>
              {/* Overlay to close popover */}
              <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)} />
              
              <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] bg-raised border border-white/10 rounded-xl shadow-[0_16px_40px_rgba(0,0,0,0.5)] z-50 animate-in fade-in slide-in-from-top-1 duration-150 overflow-hidden">
                <div className="flex justify-between items-center h-12 px-4 border-b border-white/[0.06]">
                  <span className="text-sm font-medium text-zinc-100">Filters</span>
                  <button
                    onClick={() => {
                      setCategoryFilter("All");
                      setStatusFilter("All");
                      setBoostFilter("All");
                    }}
                    className="text-[13px] text-accent-fg hover:text-zinc-100 transition-colors"
                  >
                    Clear all
                  </button>
                </div>

                <div className="p-4 space-y-5">
                {/* Category */}
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 block">Category</label>
                  <div className="max-h-48 overflow-y-auto custom-scrollbar -mx-1 px-1 space-y-0.5">
                    {categoryFilterOptions.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategoryFilter(cat)}
                        className={`flex w-full h-9 items-center justify-between gap-3 rounded-lg px-3 text-left text-[13px] transition-colors cursor-pointer ${
                          categoryFilter === cat
                            ? "bg-accent/15 text-zinc-50"
                            : "text-zinc-300 hover:bg-white/[0.05]"
                        }`}
                      >
                        <span className="truncate">{cat === "All" ? "All categories" : cat}</span>
                        {categoryFilter === cat && <Check size={14} className="shrink-0 text-accent-fg" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Filter Pills */}
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 block">Status</label>
                  <div className="flex gap-1 rounded-lg bg-well p-1 border border-white/[0.06]">
                    {["All", "Live", "Sold", "Removed"].map((status) => (
                      <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`flex-1 h-8 rounded-md px-2 text-[13px] transition-colors cursor-pointer ${
                          statusFilter === status
                            ? "bg-raised text-zinc-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                            : "text-zinc-400 hover:text-zinc-100"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Boost Filter Pills */}
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 block">Boost</label>
                  <div className="flex gap-1 rounded-lg bg-well p-1 border border-white/[0.06]">
                    {["All", "Boosted", "Standard"].map((boost) => (
                      <button
                        key={boost}
                        onClick={() => setBoostFilter(boost)}
                        className={`flex-1 h-8 rounded-md px-2 text-[13px] transition-colors cursor-pointer ${
                          boostFilter === boost
                            ? "bg-raised text-zinc-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                            : "text-zinc-400 hover:text-zinc-100"
                        }`}
                      >
                        {boost === "All" ? "All" : boost === "Boosted" ? "Boosted" : "Standard"}
                      </button>
                    ))}
                  </div>
                </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-surface border border-white/5 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-white/5 text-zinc-500 text-sm">
                <th className="px-6 py-4 font-medium text-xs capitalize">Listing ID</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Seller</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Item Name</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Price</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Category</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Views</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Status</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Boosted</th>
                <th className="px-6 py-4 font-medium text-xs capitalize">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginatedListings.map((item) => (
                <tr key={item.id} className="text-zinc-300 hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 text-sm font-mono text-zinc-500">{item.id}</td>
                  <td className="px-6 py-4">
                    <span className="font-medium">{item.seller}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-zinc-200">{item.item}</span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-[#10b981] text-lg">
                    {item.price}
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-accent/10 text-accent-fg px-3 py-1 rounded-full text-xs font-medium border border-accent/20">
                      {resolveCategoryName(item.category)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-400 font-medium">
                    {item.views}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        item.status === "Live"
                          ? "bg-green-500/10 text-green-500 border-green-500/20"
                          : item.status === "Sold"
                          ? "bg-accent/10 text-accent-fg border-accent/20"
                          : "bg-red-500/10 text-red-500 border-red-500/20"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {item.boosted ? (
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                    ) : (
                      <span className="text-zinc-700">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-zinc-500">
                      <button
                        onClick={() => setSelectedListing(item)}
                        className="p-2 bg-well hover:bg-accent/20 border border-white/5 hover:border-accent/30 text-zinc-400 hover:text-white rounded-xl transition-colors cursor-pointer"
                        title="View Listing Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteListing(item.id)}
                        className="p-2 bg-well hover:bg-red-500/20 border border-white/5 hover:border-red-500/30 text-zinc-400 hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                        title="Delete Listing"
                      >
                        <Trash2 size={16} />
                      </button>
                      <button
                        onClick={() => handleToggleBoost(item.id, item.boosted)}
                        className={`p-2 bg-well border border-white/5 rounded-xl transition-colors cursor-pointer ${
                          item.boosted
                            ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500 hover:bg-yellow-500/20"
                            : "hover:bg-yellow-500/20 hover:border-yellow-500/30 text-zinc-400 hover:text-yellow-500"
                        }`}
                        title="Toggle Boost"
                      >
                        <Star size={16} className={item.boosted ? "fill-yellow-500" : ""} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={setRowsPerPage}
          totalItems={filteredListings.length}
          itemNamePlural="listings"
        />
      </div>

      {/* Listing Details Modal */}
      <ListingDetailsModal
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
      />
    </div>
  );
}
