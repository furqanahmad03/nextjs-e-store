"use client";

import * as React from "react";
import Link from "next/link";
import { Product } from "@/types/Product";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

export default function NewArrival() {
  const [newArrivalProducts, setNewArrivalProducts] = React.useState<Product[]>(
    []
  );
  const [loading, setLoading] = React.useState(true);
  const [imageStates, setImageStates] = React.useState<{
    [key: number]: { loaded: boolean; error: boolean };
  }>({});
  const t = useTranslations("products");
  const tHero = useTranslations("hero");
  const pathname = usePathname();

  const currentLang = pathname.split("/")[1] || "en";

  // Helper function to ensure consistent image paths
  const getImagePath = (imagePath: string) => {
    if (!imagePath) return "/productImages/default.jpg";

    // If it's already a full S3 URL, return as is
    if (imagePath.startsWith("https://")) {
      return imagePath;
    }

    // If it's already a full path, return as is
    if (imagePath.startsWith("/productImages/")) {
      return imagePath;
    }

    // Otherwise, add the /productImages/ prefix
    return `/productImages/${imagePath}`;
  };

  // Helper functions for image state management
  const handleImageLoad = (productIndex: number) => {
    setImageStates((prev) => ({
      ...prev,
      [productIndex]: { loaded: true, error: false },
    }));
  };

  const handleImageError = (productIndex: number) => {
    setImageStates((prev) => ({
      ...prev,
      [productIndex]: { loaded: false, error: true },
    }));
  };

  const getImageDisplayStyle = (productIndex: number) => {
    const state = imageStates[productIndex];
    if (!state || state.error) return "none";
    return "block";
  };

  React.useEffect(() => {
    const fetchNewArrivalProducts = async () => {
      try {
        const response = await fetch("/api/products/newarrival");
        const data = await response.json();

        if (data.success && data.products) {
          setNewArrivalProducts(data.products);
        }
      } catch (error) {
        console.error("Error fetching new arrival products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNewArrivalProducts();
  }, []);

  if (loading) {
    return (
      <section className="w-full bg-white py-8">
        <div className="max-w-allowed mx-auto px-4">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              {t("featured")}
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              {t("newArrivals")}
            </h2>
          </div>
          <div className="flex items-center justify-center h-64">
            <p>Loading new arrival products...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full bg-white py-8">
      <div className="max-w-allowed mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            {t("featured")}
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t("newArrivals")}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-1">
            <div className="relative h-full max-h-[550px] border-1 border-gray-300 bg-black rounded-lg overflow-hidden group">
              {newArrivalProducts[0]?.image ? (
                <img
                  src={getImagePath(newArrivalProducts[0].image)}
                  alt={newArrivalProducts[0].name}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                  onLoad={() => handleImageLoad(0)}
                  onError={() => handleImageError(0)}
                  style={{ display: getImageDisplayStyle(0) }}
                />
              ) : (
                <div
                  className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center"
                  style={{
                    display: newArrivalProducts[0]?.image
                      ? getImageDisplayStyle(0) === "none"
                        ? "flex"
                        : "none"
                      : "flex",
                  }}
                >
                  <div className="text-center text-white">
                    <div className="w-20 h-20 mx-auto mb-4">
                      <svg fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-300">Product Image</p>
                  </div>
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0">
                <div className="bg-gradient-to-t from-black/80 via-black/60 to-transparent p-4 rounded-lg pt-10 pb-3">
                  <div className="text-white flex flex-col justify-end">
                    <h3 className="text-2xl font-bold mb-2">
                      {newArrivalProducts[0]?.name || "Product"}
                    </h3>
                    <p className="text-gray-200 mb-4 max-w-xs text-sm">
                      {newArrivalProducts[0]?.description
                        ? newArrivalProducts[0].description
                            .replace(/<[^>]*>/g, "")
                            .substring(0, 100) + "..."
                        : "Product description"}
                    </p>
                    <Link
                      href={`/${currentLang}/products/${
                        newArrivalProducts[0]?.id || 1
                      }`}
                      className="text-sm w-fit border border-white text-white font-medium hover:text-black hover:bg-white transition-colors duration-300 px-4 py-2 rounded-sm"
                    >
                      {tHero("shopNow")}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-end space-y-6 lg:col-span-1">
            <div className="relative lg:h-64 h-52 bg-gradient-to-r from-gray-700 via-gray-700 to-gray-900 rounded-lg overflow-hidden group flex">
              <div className="w-1/2 flex items-end p-4">
                <div className="rounded-lg w-full">
                  <div className="text-white">
                    <h3 className="text-lg font-bold mb-1">
                      {newArrivalProducts[1]?.name || "Product"}
                    </h3>
                    <p className="text-gray-200 text-sm mb-3 max-w-xs">
                      {newArrivalProducts[1]?.description
                        ? newArrivalProducts[1].description
                            .replace(/<[^>]*>/g, "")
                            .substring(0, 80) + "..."
                        : "Product description"}
                    </p>
                    <Link
                      href={`/${currentLang}/products/${
                        newArrivalProducts[1]?.id || 1
                      }`}
                      className="text-sm border border-white text-white font-medium hover:text-black hover:bg-white transition-colors duration-300 px-4 py-2 rounded-sm"
                    >
                      {tHero("shopNow")}
                    </Link>
                  </div>
                </div>
              </div>
              <div className="w-1/2 h-full relative">
                {newArrivalProducts[1]?.image ? (
                  <img
                    src={getImagePath(newArrivalProducts[1].image)}
                    alt={newArrivalProducts[1].name}
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    onLoad={() => handleImageLoad(1)}
                    onError={() => handleImageError(1)}
                    style={{ display: getImageDisplayStyle(1) }}
                  />
                ) : (
                  <div
                    className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center"
                    style={{
                      display: newArrivalProducts[1]?.image
                        ? getImageDisplayStyle(1) === "none"
                          ? "flex"
                          : "none"
                        : "flex",
                    }}
                  >
                    <div className="text-center text-white">
                      <div className="w-12 h-12 mx-auto mb-2">
                        <svg fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <p className="text-xs text-gray-300">Image</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="relative lg:h-64 h-52 bg-black rounded-lg overflow-hidden group">
                {newArrivalProducts[2]?.image ? (
                  <img
                    src={getImagePath(newArrivalProducts[2].image)}
                    alt={newArrivalProducts[2].name}
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    onLoad={() => handleImageLoad(2)}
                    onError={() => handleImageError(2)}
                    style={{ display: getImageDisplayStyle(2) }}
                  />
                ) : (
                  <div
                    className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center"
                    style={{
                      display: newArrivalProducts[2]?.image
                        ? getImageDisplayStyle(2) === "none"
                          ? "flex"
                          : "none"
                        : "flex",
                    }}
                  >
                    <div className="text-center text-white">
                      <div className="w-12 h-12 mx-auto mb-2">
                        <svg fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <p className="text-xs text-gray-300">Image</p>
                    </div>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 drop-shadow-lg">
                  <div className="bg-gradient-to-t from-black/80 via-black/60 to-transparent p-3 rounded-lg pt-10 pb-3">
                    <div className="text-white flex flex-col justify-end">
                      <h3 className="text-lg font-bold mb-1">
                        {newArrivalProducts[2]?.name || "Product"}
                      </h3>
                      <p className="text-gray-200 text-sm mb-3 max-w-xs">
                        {newArrivalProducts[2]?.description
                          ? newArrivalProducts[2].description
                              .replace(/<[^>]*>/g, "")
                              .substring(0, 60) + "..."
                          : "Product description"}
                      </p>
                      <Link
                        href={`/${currentLang}/products/${
                          newArrivalProducts[2]?.id || 1
                        }`}
                        className="text-sm text-center border border-white text-white font-medium hover:text-black hover:bg-white transition-colors duration-300 px-4 py-2 rounded-sm"
                      >
                        {tHero("shopNow")}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative lg:h-64 h-52 bg-black rounded-lg overflow-hidden group">
                {newArrivalProducts[3]?.image ? (
                  <img
                    src={getImagePath(newArrivalProducts[3].image)}
                    alt={newArrivalProducts[3].name}
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    onLoad={() => handleImageLoad(3)}
                    onError={() => handleImageError(3)}
                    style={{ display: getImageDisplayStyle(3) }}
                  />
                ) : (
                  <div
                    className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center"
                    style={{
                      display: newArrivalProducts[3]?.image
                        ? getImageDisplayStyle(3) === "none"
                          ? "flex"
                          : "none"
                        : "flex",
                    }}
                  >
                    <div className="text-center text-white">
                      <div className="w-12 h-12 mx-auto mb-2">
                        <svg fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <p className="text-xs text-gray-300">Image</p>
                    </div>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 drop-shadow-lg">
                  <div className="bg-gradient-to-t from-black/80 via-black/60 to-transparent p-3 rounded-lg pt-10 pb-3">
                    <div className="text-white flex flex-col justify-end">
                      <h3 className="text-lg font-bold mb-1">
                        {newArrivalProducts[3]?.name || "Product"}
                      </h3>
                      <p className="text-gray-300 text-sm mb-3 max-w-xs">
                        {newArrivalProducts[3]?.description
                          ? newArrivalProducts[3].description
                              .replace(/<[^>]*>/g, "")
                              .substring(0, 60) + "..."
                          : "Product description"}
                      </p>
                      <Link
                        href={`/${currentLang}/products/${
                          newArrivalProducts[3]?.id || 1
                        }`}
                        className="text-sm text-center border border-white text-white font-medium hover:text-black hover:bg-white transition-colors duration-300 px-4 py-2 rounded-sm"
                      >
                        {tHero("shopNow")}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
