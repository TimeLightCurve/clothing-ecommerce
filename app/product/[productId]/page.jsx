"use client";

import ProductDetailsSinglePage from "@/components/ProductDetailsSinglePage.jsx"
import useCartStore from "@/store/cartStore"
import axios from "axios"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"

export default function ProductPage({ params }) {
  const [product, setProduct] = useState(null);
  const [colorVariants, setColorVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [allReviews, setAllReviews] = useState([]);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();
  const addItem = useCartStore((state) => state.addItem);

  const { productId } = params;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`/api/product/${productId}`);
        const fetchedProduct = res.data;
        setProduct(fetchedProduct);

        // Fetch color variants if this product has a baseSlug
        if (fetchedProduct.baseSlug) {
          const variantsRes = await axios.get(
            `/api/products/variants?baseSlug=${encodeURIComponent(fetchedProduct.baseSlug)}`
          );
          setColorVariants(variantsRes.data.variants || []);
          console.log("Color Variants: ", variantsRes.data.variants);
        }

        if (session) {
          checkWishlistStatus(fetchedProduct._id);
        }
      } catch (error) {
        if (error.response && error.response.status === 404) {
          router.push("/404");
        } else {
          setError("Failed to load product");
          console.log(error);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    fetchAllReveiws();
  }, [productId, router, session]);

  const averageRating = allReviews.length
    ? allReviews.reduce((acc, review) => acc + review.rating, 0) /
      allReviews.length
    : 0;

  const fetchAllReveiws = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `/api/review/allReviews?productId=${productId}`
      );
      setAllReviews(res.data.review);
    } catch (error) {
      setError("Failed to load reviews");
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const checkWishlistStatus = async (productId) => {
    try {
      const res = await axios.get("/api/wishlistAll");
      setIsInWishlist(res.data.items.some((item) => item._id === productId));
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddToCart = (variant = {}) => {
    const selectedProduct = variant.selectedProduct || product
    addItem({
      ...selectedProduct,
      selectedColor: variant.selectedColor || selectedProduct.colorName || null,
      selectedSize: variant.selectedSize || null,
    });
    toast.success("Added item to cart");
  };

  const toggleWishlist = async () => {
    if (!session) {
      router.push("/login");
      return;
    }
    try {
      if (isInWishlist) {
        await axios.delete("/api/wishlist", {
          data: { productId: product._id },
        });
        setIsInWishlist(false);
        toast.success("Removed from wishlist");
      } else {
        await axios.put("/api/wishlist", { productId: product._id });
        setIsInWishlist(true);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-32 w-32 border-t-4 border-b-4 border-black"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center text-red-500 bg-red-100 rounded-lg">
        <h1 className="text-2xl font-bold mb-4">Error</h1>
        <p>{error}</p>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className=" flex flex-col w-full h-full ">
      {/* <div className=" flex w-full h-24 shrink-0"/> */}
    <ProductDetailsSinglePage
      product={product}
      colorVariants={colorVariants}
      averageRating={averageRating}
      allReviews={allReviews}
      isInWishlist={isInWishlist}
      handleAddToCart={handleAddToCart}
      toggleWishlist={toggleWishlist}
      />
    </div>
  );
}
