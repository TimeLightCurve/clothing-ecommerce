import dbConnect from '@/utils/config/dbConnection'
import Order from '@/utils/models/Order'
import { Product } from '@/utils/models/Product'
import { NextResponse } from 'next/server'

function normalizeOrderSelections(order) {
    const plainOrder = order.toObject ? order.toObject() : order

    return {
      ...plainOrder,
      cartProducts: (plainOrder.cartProducts || []).map((item) => {
        const product = item.product || {}
        const selectedSize =
          item.selectedSize ||
          product.sizes?.find((size) => size.inStock)?.label ||
          product.sizes?.[0]?.label ||
          ''

        return {
          ...item,
          selectedColor: item.selectedColor || product.colorName || '',
          selectedSize,
        }
      }),
    }
}

export async function GET(request, {params}){
    const {orderId} = params;

    await dbConnect();

    try {
        const order = await Order.findById(orderId).populate({
          path: "cartProducts.product",
          model: Product,
        });

        if(!order){
           return NextResponse.json(
             {
               error: "Failed to fetch order",
             },
             { status: 404 }
           );
        }

        return NextResponse.json(normalizeOrderSelections(order))
        
    } catch (error) {
        console.log("Error fetching order:" , error);
        return NextResponse.json({
            error: "Internal server error at api/order/[orderId]"
        }, {status: 500})
        
    }
}


