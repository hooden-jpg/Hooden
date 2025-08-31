import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { ToastProvider, useToast } from "@/components/ui/use-toast";
import { ShoppingCart, Search, Menu, X, Minus, Plus, Truck, ShieldCheck, Sparkles, Instagram, Facebook, Twitter } from "lucide-react";

/**
 * HOODEN — Minimal Storefront
 * - Single-file React app that you can deploy as a static site
 * - Tailwind + shadcn/ui + Framer Motion
 * - Mock data + cart state (client-only)
 * - Sections: Hero, Shop, About, Contact
 */

// ---------------------- Util & Mock Data ----------------------
const CATEGORIES = ["Hoodies", "Tees", "Bottoms", "Accessories"] as const;

type Category = typeof CATEGORIES[number];

const PRODUCTS: Array<{
  id: string;
  name: string;
  price: number;
  category: Category;
  tags?: string[];
  colors: string[];
  sizes: string[];
  image: string;
  featured?: boolean;
  bestseller?: boolean;
  new?: boolean;
}> = [
  {
    id: "hdn-hoodie-001",
    name: "Hooden Core Hoodie",
    price: 2999,
    category: "Hoodies",
    tags: ["Heavyweight", "Oversized"],
    colors: ["Black", "Ash", "Olive"],
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop",
    featured: true,
    bestseller: true,
  },
  {
    id: "hdn-tee-001",
    name: "Infinity Chain Tee",
    price: 1499,
    category: "Tees",
    tags: ["Graphic", "Soft Touch"],
    colors: ["White", "Black"],
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=1200&auto=format&fit=crop",
    new: true,
  },
  {
    id: "hdn-bottoms-001",
    name: "Utility Cargo Joggers",
    price: 2499,
    category: "Bottoms",
    tags: ["Tapered", "Stretch"],
    colors: ["Charcoal", "Khaki"],
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1592878897037-3b12dfe24377?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "hdn-cap-001",
    name: "Minimal Cap",
    price: 999,
    category: "Accessories",
    tags: ["Adjustable"],
    colors: ["Black", "Sand"],
    sizes: ["OS"],
    image:
      "https://images.unsplash.com/photo-1516826957135-700dedea698c?q=80&w=1200&auto=format&fit=crop",
    bestseller: true,
  },
  {
    id: "hdn-hoodie-002",
    name: "Hooden Zip Hoodie",
    price: 3299,
    category: "Hoodies",
    tags: ["Medium Weight", "Classic Fit"],
    colors: ["Navy", "Grey"],
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1548883354-94bcfe321e84?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "hdn-tee-002",
    name: "Everyday Blank Tee",
    price: 1199,
    category: "Tees",
    tags: ["200 GSM", "Staple"],
    colors: ["Black", "Moss", "Stone"],
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200&auto=format&fit=crop",
  },
];

function formatINR(paisa: number) {
  return (paisa / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  });
}

// Infinity chain logo mark (SVG)
function HoodenMark({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 80" className={className} aria-label="Hooden Infinity Chain">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopOpacity="1" />
          <stop offset="100%" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <path
        d="M20,40 C20,20 40,10 60,40 C80,70 100,60 120,40 C140,20 160,10 180,40"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M20,40 C20,60 40,70 60,40 C80,10 100,20 120,40 C140,60 160,70 180,40"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={0.5}
      />
    </svg>
  );
}

// ---------------------- Cart State ----------------------
interface CartItem {
  id: string;
  qty: number;
  size?: string;
  color?: string;
}

function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const add = (item: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (p) => p.id === item.id && p.size === item.size && p.color === item.color
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + item.qty };
        return copy;
      }
      return [...prev, item];
    });
  };
  const remove = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx));
  const updateQty = (idx: number, qty: number) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, qty: Math.max(1, qty) } : it)));
  const total = useMemo(
    () =>
      items.reduce((sum, it) => {
        const prod = PRODUCTS.find((p) => p.id === it.id);
        return sum + (prod ? prod.price * it.qty : 0);
      }, 0),
    [items]
  );
  const clear = () => setItems([]);
  return { items, add, remove, updateQty, total, clear };
}

// ---------------------- Main App ----------------------
export default function App() {
  return (
    <ToastProvider>
      <Site />
    </ToastProvider>
  );
}

function Site() {
  const cart = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeCats, setActiveCats] = useState<Category[]>([]);
  const [price, setPrice] = useState([0, 4000]);
  const { toast } = useToast();

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase());
      const matchesCat = activeCats.length ? activeCats.includes(p.category) : true;
      const matchesPrice = p.price >= price[0] && p.price <= price[1] * 100; // slider is in hundreds
      return matchesQuery && matchesCat && matchesPrice;
    });
  }, [query, activeCats, price]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 selection:bg-neutral-900 selection:text-white">
      <Header onMenu={() => setMobileOpen(true)} cart={cart} />

      {/* Hero */}
      <section id="home" className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,rgba(0,0,0,0.06),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(0,0,0,0.05),transparent_40%),radial-gradient(circle_at_50%_100%,rgba(0,0,0,0.06),transparent_40%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5" /> New drop live now
              </div>
              <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight">
                Hooden — Streetwear with an <span className="underline underline-offset-8 decoration-4">infinite</span> edge.
              </h1>
              <p className="mt-4 text-neutral-600 max-w-xl">
                Minimal silhouettes. Premium fabrics. Designed to last. Explore the Infinity Chain collection & core staples.
              </p>
              <div className="mt-6 flex gap-3">
                <a href="#shop"><Button size="lg">Shop Now</Button></a>
                <a href="#about"><Button variant="outline" size="lg">About Hooden</Button></a>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-neutral-600">
                <div className="flex items-center gap-2"><Truck className="w-4 h-4" /> Free shipping over ₹1,999</div>
                <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> 30-day returns</div>
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1520975730399-5f2ff1f3f76f?q=80&w=1600&auto=format&fit=crop"
                  alt="Hooden hero"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white/80 backdrop-blur rounded-2xl p-4 shadow-lg border flex items-center gap-3">
                <HoodenMark className="w-10 h-10" />
                <div>
                  <div className="font-semibold leading-tight">Infinity Chain Edition</div>
                  <div className="text-xs text-neutral-600">Limited pieces available</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Shop */}
      <section id="shop" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">Shop</h2>
            <p className="text-neutral-600">Browse the latest from Hooden.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search products"
                className="pl-9 w-64"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Filters</Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-6">
                  <div>
                    <div className="font-medium mb-3">Category</div>
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORIES.map((c) => (
                        <label key={c} className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={activeCats.includes(c)}
                            onCheckedChange={(v) =>
                              setActiveCats((prev) =>
                                v ? [...prev, c] : prev.filter((x) => x !== c)
                              )
                            }
                          />
                          {c}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium mb-3">Price (₹0–₹4,000)</div>
                    <Slider value={price} min={0} max={40} step={1} onValueChange={setPrice} />
                    <div className="mt-2 text-sm text-neutral-600">Up to {formatINR(price[1] * 100)}</div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <AnimatePresence>
            {filtered.map((p) => (
              <motion.div key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <ProductCard product={p} onAdd={(variant) => {
                  cart.add({ id: p.id, qty: 1, ...variant });
                  toast({ title: "Added to cart", description: `${p.name}` });
                }} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-white border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold">About Hooden</h3>
            <p className="mt-3 text-neutral-700">
              Born from a love for minimal streetwear, Hooden blends clean lines with durable materials.
              Our signature Infinity Chain represents unbreakable craft and continuity. Every piece is engineered
              for comfort, longevity, and everyday versatility.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <ValueCard title="Premium Fabric" desc="Heavyweight cotton, smooth hand feel" />
              <ValueCard title="Responsible" desc="Low-impact packaging & sourcing" />
              <ValueCard title="Made to Last" desc="Reinforced seams, quality trims" />
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1520975682031-d6b80e0186cf?q=80&w=1600&auto=format&fit=crop"
              alt="About Hooden"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold">Contact</h3>
            <p className="mt-2 text-neutral-600">For wholesale, collaborations, or support—drop us a line.</p>
            <form
              className="mt-6 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                // demo only
                alert("Thanks for contacting Hooden! We'll get back to you shortly.");
              }}
            >
              <div className="grid sm:grid-cols-2 gap-3">
                <Input placeholder="Your name" required />
                <Input placeholder="Email" type="email" required />
              </div>
              <Input placeholder="Subject" required />
              <textarea placeholder="Message" className="w-full border rounded-xl p-3 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-neutral-900" required />
              <Button type="submit">Send Message</Button>
            </form>
          </div>
          <div className="bg-white border rounded-3xl p-6">
            <h4 className="font-semibold">Follow us</h4>
            <div className="mt-3 flex gap-3 text-neutral-600">
              <a href="#" aria-label="Instagram" className="hover:text-neutral-900"><Instagram className="w-5 h-5" /></a>
              <a href="#" aria-label="Twitter" className="hover:text-neutral-900"><Twitter className="w-5 h-5" /></a>
              <a href="#" aria-label="Facebook" className="hover:text-neutral-900"><Facebook className="w-5 h-5" /></a>
            </div>
            <div className="mt-6 text-sm text-neutral-600">
              <p>Email: hello@hooden.co</p>
              <p>Phone: +91 90000 00000</p>
              <p>Address: Hyderabad, India</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HoodenMark className="w-6 h-6" />
            <span className="font-semibold">Hooden</span>
          </div>
          <div className="text-sm text-neutral-600">© {new Date().getFullYear()} Hooden Apparel Co. All rights reserved.</div>
        </div>
      </footer>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40">
            <motion.div initial={{ x: -320 }} animate={{ x: 0 }} exit={{ x: -320 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="absolute top-0 left-0 h-full w-72 bg-white shadow-2xl p-6 flex flex-col">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><HoodenMark className="w-7 h-7" /><span className="font-semibold">Hooden</span></div>
                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-xl hover:bg-neutral-100"><X className="w-5 h-5" /></button>
              </div>
              <nav className="mt-6 flex flex-col gap-3 text-sm">
                <a href="#home" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl hover:bg-neutral-100">Home</a>
                <a href="#shop" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl hover:bg-neutral-100">Shop</a>
                <a href="#about" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl hover:bg-neutral-100">About</a>
                <a href="#contact" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl hover:bg-neutral-100">Contact</a>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <CartDrawer cart={cart} />
    </div>
  );
}

// ---------------------- Header ----------------------
function Header({ onMenu, cart }: { onMenu: () => void; cart: ReturnType<typeof useCart> }) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="md:hidden p-2 rounded-xl hover:bg-neutral-100" onClick={onMenu}><Menu className="w-5 h-5" /></button>
          <a href="#home" className="flex items-center gap-2">
            <HoodenMark className="w-7 h-7" />
            <span className="font-semibold text-lg">Hooden</span>
          </a>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <a href="#shop" className="hover:underline underline-offset-4">Shop</a>
          <a href="#about" className="hover:underline underline-offset-4">About</a>
          <a href="#contact" className="hover:underline underline-offset-4">Contact</a>
        </nav>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-xl" aria-label="Open cart">
                <ShoppingCart className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <CartPanel cart={cart} compact />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

// ---------------------- Product Card ----------------------
function ProductCard({ product, onAdd }: { product: (typeof PRODUCTS)[number]; onAdd: (v: { size?: string; color?: string }) => void; }) {
  const defaultSize = product.sizes[0];
  const defaultColor = product.colors[0];
  const [size, setSize] = useState<string | undefined>(defaultSize);
  const [color, setColor] = useState<string | undefined>(defaultColor);

  return (
    <Card className="overflow-hidden rounded-2xl">
      <CardHeader className="p-0">
        <div className="relative">
          <img src={product.image} alt={product.name} className="w-full h-64 object-cover" />
          <div className="absolute top-3 left-3 flex gap-2">
            {product.bestseller && <Badge>Bestseller</Badge>}
            {product.new && <Badge variant="outline">New</Badge>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base">{product.name}</CardTitle>
          <div className="font-semibold">{formatINR(product.price)}</div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-neutral-600 flex-wrap">
          {product.tags?.map((t) => (
            <span key={t} className="px-2 py-1 rounded-full bg-neutral-100">{t}</span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm">
          <Tabs defaultValue={size} onValueChange={setSize}>
            <TabsList className="grid grid-cols-4">
              {product.sizes.map((s) => (
                <TabsTrigger key={s} value={s}>{s}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs">
          {product.colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`px-3 py-1 rounded-full border ${color === c ? "bg-neutral-900 text-white border-neutral-900" : "bg-white"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </CardContent>
      <CardFooter className="p-4">
        <div className="flex w-full items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1">Quick view</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>{product.name}</DialogTitle>
              </DialogHeader>
              <div className="grid md:grid-cols-2 gap-6">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-xl" />
                <div>
                  <div className="text-2xl font-semibold">{formatINR(product.price)}</div>
                  <p className="mt-2 text-neutral-600 text-sm">
                    Premium materials. Built for daily wear. The Infinity Chain detail symbolizes continuity & craft.
                  </p>
                  <div className="mt-4">
                    <div className="text-sm font-medium mb-2">Choose size</div>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((s) => (
                        <button key={s} onClick={() => setSize(s)} className={`px-3 py-1 rounded-full border ${size === s ? "bg-neutral-900 text-white border-neutral-900" : "bg-white"}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="text-sm font-medium mb-2">Choose color</div>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((c) => (
                        <button key={c} onClick={() => setColor(c)} className={`px-3 py-1 rounded-full border ${color === c ? "bg-neutral-900 text-white border-neutral-900" : "bg-white"}`}>{c}</button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 flex gap-2">
                    <Button onClick={() => onAdd({ size, color })}>
                      <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
                    </Button>
                    <Button variant="outline">Wishlist</Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button className="flex-1" onClick={() => onAdd({ size, color })}>
            <ShoppingCart className="w-4 h-4 mr-2" /> Add
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

function ValueCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-white border rounded-2xl p-4">
      <div className="font-semibold">{title}</div>
      <div className="text-sm text-neutral-600 mt-1">{desc}</div>
    </div>
  );
}

// ---------------------- Cart Drawer & Panel ----------------------
function CartDrawer({ cart }: { cart: ReturnType<typeof useCart> }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="fixed bottom-6 right-6 rounded-2xl shadow-xl" size="lg">
          <ShoppingCart className="w-4 h-4 mr-2" /> {cart.items.length} · {formatINR(cart.total)}
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <CartPanel cart={cart} />
      </SheetContent>
    </Sheet>
  );
}

function CartPanel({ cart, compact = false }: { cart: ReturnType<typeof useCart>; compact?: boolean }) {
  const { items, updateQty, remove, total, clear } = cart;

  return (
    <div className="flex flex-col h-full">
      {!compact && (
        <SheetHeader>
          <SheetTitle>Your Cart</SheetTitle>
        </SheetHeader>
      )}
      <div className="mt-4 space-y-4 flex-1 overflow-auto pr-2">
        {items.length === 0 ? (
          <div className="text-sm text-neutral-600">Your cart is empty.</div>
        ) : (
          items.map((it, idx) => {
            const p = PRODUCTS.find((x) => x.id === it.id)!;
            return (
              <div key={idx} className="grid grid-cols-[64px,1fr,auto] gap-3 items-center border rounded-2xl p-3">
                <img src={p.image} alt={p.name} className="w-16 h-16 object-cover rounded-xl" />
                <div>
                  <div className="font-medium leading-tight">{p.name}</div>
                  <div className="text-xs text-neutral-600">{it.color} · {it.size}</div>
                  <div className="text-sm font-semibold mt-1">{formatINR(p.price)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg border" onClick={() => updateQty(idx, Math.max(1, it.qty - 1))}><Minus className="w-4 h-4" /></button>
                  <div className="w-8 text-center text-sm">{it.qty}</div>
                  <button className="p-2 rounded-lg border" onClick={() => updateQty(idx, it.qty + 1)}><Plus className="w-4 h-4" /></button>
                  <button className="ml-2 text-xs text-neutral-600 underline" onClick={() => remove(idx)}>Remove</button>
                </div>
              </div>
            );
          })
        )}
      </div>
      <div className="mt-4 border-t pt-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span>Subtotal</span>
          <span className="font-semibold">{formatINR(total)}</span>
        </div>
        <Button disabled={items.length === 0} className="w-full">Checkout</Button>
        <Button variant="outline" onClick={clear} disabled={items.length === 0} className="w-full">Clear Cart</Button>
        <p className="text-[11px] text-neutral-500">Taxes & shipping calculated at checkout.</p>
      </div>
    </div>
  );
}
