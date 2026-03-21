import useCartStore from "@/store/cartStore"
import formatToFa from "@/utils/formatNumber"
import axios from "axios"
import { Heart, Plus } from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import toast from "react-hot-toast"

export default function ProductCard({ product, onWishlistUpdate }) {
  const [isHovered, setIsHovered] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const [wishlistItems, setWishlistItems] = useState([]);

  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (session) {
        try {
          const response = await axios.get(`/api/wishlistAll`);
          setWishlistItems(response.data.items);
        } catch (error) {
          console.log(error);
        }
      }
    };
    checkWishlistStatus();
  }, [session]);

  const isInWishlist = useMemo(()=> {
    return wishlistItems.some((item)=> item._id === product._id);

  }, [wishlistItems, product._id]);

  const handleAddToCart = (e)=> {
    e.preventDefault();
    addItem(product);
    toast.success("Product added to Cart!")
  }

  const toggleWishlist = async (e)=> {
    e.preventDefault();
    if(!session){
        router.push("/login")
        return
    }
    try {
        if(isInWishlist){
            await axios.delete("/api/wishlist", {
              data: { productId: product._id },
            });
            setWishlistItems((prevItems)=> prevItems.filter((item)=> item._id !== product._id))
            toast.success("Removed the item from wishlist")
        } else {
            await axios.put("/api/wishlist", { productId: product._id });
            setWishlistItems((prevItems) =>
              [...prevItems, product]
            );
            toast.success("Added the item to the wishlist");
        }
        if(onWishlistUpdate){
            onWishlistUpdate();
        }
    } catch (error) {
        console.log(error);
        toast.error("Something went wrong with the wishlist")
        
    }
  }

  return (
    <div
      className="flex flex-col bg-white overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product._id}`}>
        <div className="relative sm:h-[22rem] lg:h-[32rem] h-[26rem] w-full">
          <Image
            src={product.displayImage || product.images?.[0] || "/placeholder.jpg"}
            alt={product.name}
            fill // Replaces layout="fill"
            style={{ objectFit: "cover" }} // Replaces objectFit="cover"
            priority={true} // Adds priority to the image
          />
          {isHovered && (
            <div className="absolute inset-0 top-[75%] flex justify-between items-center px-4">
              <button
                onClick={toggleWishlist}
                className="p-2 bg-white rounded-full hover:bg-red-100 transition-colors duration-200"
              >
                <Heart
                  className={`h-6 w-6 ${
                    isInWishlist ? "text-red-500 fill-current" : "text-red-500"
                  }`}
                />
              </button>
              <button
                onClick={handleAddToCart}
                className="p-2 bg-white rounded-full hover:bg-blue-100 transition-colors duration-200"
              >
                <Plus className="h-6 w-6 text-blue-500" />
              </button>
            </div>
          )}
        </div>
        <div className="p-4 font-nian">
          <h2 className="text-base font-medium  text-gray-800/80 truncate">
            {product.name}
          </h2>
          {/* <p className="text-xs text-slate-400 ">{product.brand}</p> */}
          <div className="flex justify-between items-center mt-0 font-nian">
            <p className="flex items-center gap-2 text-base font-semibold text-gray-900/70">
              <span className=" font-nian text-xl">
                {formatToFa(product.price)}
              </span>
              تومان 
            </p>
            {/* {product.originalPrice && (
              <p className="text-sm text-gray-500 line-through">
                تومان {product.originalPrice.toFixed(2)}
              </p>
            )} */}
          </div>
        </div>
      </Link>
    </div>
  );
}
