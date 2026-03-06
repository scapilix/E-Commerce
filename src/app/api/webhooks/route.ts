import { stripe } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get('stripe-signature') as string;

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, endpointSecret!);
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      // 1. Retrieve the session with line items to get metadata
      const sessionWithLineItems = await stripe.checkout.sessions.retrieve(session.id, {
        expand: ['line_items.data.price.product'],
      });

      const lineItems = sessionWithLineItems.line_items?.data;

      if (!lineItems) throw new Error('No line items found in session');

      // 2. Iterate through items and update stock via Supabase RPC
      for (const item of lineItems) {
        const product = item.price?.product as Stripe.Product;
        const metadata = product?.metadata;

        if (metadata?.variant_id) {
          const { error } = await supabase.rpc('decrement_stock', {
            p_variant_id: metadata.variant_id,
            p_amount: item.quantity
          });

          if (error) {
            console.error(`Inventory Update Failed for variant ${metadata.variant_id}:`, error);
            // In a real app, you might want to queue this for retry or alert admin
          }
        }
      }

      // 3. Create Order in Database
      const { error: orderError } = await supabase.from('orders').insert({
        customer_id: session.customer as string | null,
        status: 'paid',
        total_amount: (session.amount_total ?? 0) / 100,
        payment_method: session.payment_method_types?.[0]
      });

      if (orderError) console.error('Order Creation Failed:', orderError);

    } catch (error) {
      console.error('Webhook Processing Error:', error);
      return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
