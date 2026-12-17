
import { useEffect, useMemo, useState } from "react";
import "./App.css";

interface Product {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number | string;
  stock: number;
  description?: string;
  specifications?: Record<string, string>;
  image_url?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

const money = (price: number | string) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(price));

const productImages: Record<string, string> = {
  "Vivobook 14":
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900",
  "IdeaPad Slim 3":
    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=900",
  "Nitro V 15":
    "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=900",
  "Galaxy A56":
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900",
  "Redmi Note 14":
    "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=900",
};

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Halo! Saya RetailAI. Saya siap membantu menemukan produk yang sesuai dengan kebutuhan dan budget Anda.",
    },
  ]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          throw new Error("Tidak dapat mengambil data produk.");
        }

        const result = await response.json();
        setProducts(
          Array.isArray(result)
            ? result
            : result.data || result.products || []
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Terjadi kesalahan."
        );
      } finally {
        setProductsLoading(false);
      }
    }

    loadProducts();
  }, []);

  const categories = useMemo(
    () => [
      "Semua",
      ...new Set(products.map((product) => product.category)),
    ],
    [products]
  );

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const keyword = search.toLowerCase();

        const matchesSearch =
          `${product.name} ${product.brand} ${product.category}`
            .toLowerCase()
            .includes(keyword);

        const matchesCategory =
          category === "Semua" || product.category === category;

        return matchesSearch && matchesCategory;
      }),
    [products, search, category]
  );

  async function sendMessage(customQuestion?: string) {
    const message = (customQuestion ?? question).trim();

    if (!message || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: message }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "AI gagal merespons.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: result.answer },
      ]);
    } catch (err) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? `Maaf, ${err.message}`
              : "Terjadi kesalahan pada server.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function askAboutProduct(product: Product) {
    sendMessage(
      `Jelaskan ${product.name} dari ${product.brand}, termasuk harga, stok, spesifikasi, dan keunggulannya.`
    );
    setSelectedProduct(null);
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">R</span>
          <span>
            <strong>RetailAI</strong>
            <small>SMART COMMERCE</small>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#catalog">Products</a>
          <a href="#assistant">AI Assistant</a>
        </nav>

        <div className="nav-status">
          <span className="online-dot" />
          AI Online
        </div>
      </header>

      <main className="main-layout">
        <section className="store-content">
          <section className="hero" id="home">
            <div className="hero-content">
              <span className="hero-tag">
                <span className="online-dot" />
                SMARTER WAY TO SHOP
              </span>

              <h1>
                Find your next
                <br />
                <span>favorite technology.</span>
              </h1>

              <p>
                Discover quality electronics and get personalized
                recommendations powered by artificial intelligence.
              </p>

              <a className="primary-button" href="#catalog">
                Explore Collection <span>↗</span>
              </a>

              <div className="hero-note">
                <span>✦</span> Shopping made smarter with AI
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-circle" />
              <div className="hero-product">
                <img
                  src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900"
                  alt="Laptop"
                />
              </div>
              <div className="floating-card">
                <span className="floating-icon">✦</span>
                <div>
                  <strong>AI Recommendation</strong>
                  <small>Find your perfect device</small>
                </div>
              </div>
            </div>
          </section>

          <section className="benefits">
            <div>
              <span className="benefit-icon">✦</span>
              <div>
                <strong>AI Powered</strong>
                <small>Smart recommendations</small>
              </div>
            </div>
            <div>
              <span className="benefit-icon">◇</span>
              <div>
                <strong>Curated Products</strong>
                <small>Quality tech collection</small>
              </div>
            </div>
            <div>
              <span className="benefit-icon">⌕</span>
              <div>
                <strong>Smart Discovery</strong>
                <small>Find products faster</small>
              </div>
            </div>
          </section>

          <section className="catalog" id="catalog">
            <div className="section-heading">
              <div>
                <span className="section-label">OUR COLLECTION</span>
                <h2>Explore Products</h2>
                <p>Find the right technology for your everyday needs.</p>
              </div>
              <span className="total-products">
                {products.length} Products
              </span>
            </div>

            <div className="catalog-controls">
              <div className="search-input">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products or brands..."
                />
              </div>

              <div className="category-list">
                {categories.map((item) => (
                  <button
                    key={item}
                    className={category === item ? "active" : ""}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {productsLoading ? (
              <div className="empty-state">Loading products...</div>
            ) : error ? (
              <div className="empty-state error">{error}</div>
            ) : filteredProducts.length === 0 ? (
              <div className="empty-state">
                No products found. Try another search.
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const image =
                    product.image_url ||
                    productImages[product.name] ||
                    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900";

                  return (
                    <article className="product-card" key={product.id}>
                      <button
                        className="product-image"
                        onClick={() => setSelectedProduct(product)}
                        aria-label={`View ${product.name}`}
                      >
                        <span className="image-category">
                          {product.category}
                        </span>
                        <img src={image} alt={product.name} />
                        <span className="view-label">Quick View ↗</span>
                      </button>

                      <div className="product-details">
                        <span className="product-brand">
                          {product.brand}
                        </span>
                        <h3>{product.name}</h3>

                        <div className="product-price-row">
                          <strong>{money(product.price)}</strong>
                          <span
                            className={
                              product.stock > 0
                                ? "stock-status"
                                : "stock-status unavailable"
                            }
                          >
                            {product.stock > 0
                              ? `${product.stock} in stock`
                              : "Out of stock"}
                          </span>
                        </div>

                        <button
                          className="product-ai-button"
                          onClick={() => askAboutProduct(product)}
                        >
                          <span>✦</span> Ask AI about product
                          <span className="arrow">↗</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <footer className="footer">
            <span>© 2026 RetailAI</span>
            <span>AI-powered shopping experience</span>
          </footer>
        </section>

        <aside className="assistant-panel" id="assistant">
          <div className="assistant-header">
            <div className="assistant-identity">
              <div className="assistant-logo">✦</div>
              <div>
                <strong>RetailAI Assistant</strong>
                <span>
                  <i /> AI Shopping Copilot
                </span>
              </div>
            </div>
            <span className="assistant-menu">•••</span>
          </div>

          <div className="assistant-welcome">
            <span className="section-label">YOUR PERSONAL AI ASSISTANT</span>
            <h2>How can I help you today?</h2>
            <p>
              Ask about products, compare specifications, or get
              recommendations based on your budget.
            </p>
          </div>

          <div className="chat-area">
            <div className="chat-label">CONVERSATION</div>

            {messages.map((message, index) => (
              <div
                className={`chat-row ${message.role}`}
                key={index}
              >
                {message.role === "assistant" && (
                  <span className="chat-avatar">✦</span>
                )}
                <div className="chat-bubble">{message.content}</div>
              </div>
            ))}

            {loading && (
              <div className="chat-row assistant">
                <span className="chat-avatar">✦</span>
                <div className="chat-bubble typing">
                  RetailAI sedang berpikir...
                </div>
              </div>
            )}
          </div>

          <div className="chat-input-area">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask RetailAI anything..."
              rows={2}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !question.trim()}
              aria-label="Send message"
            >
              ↑
            </button>
          </div>

          <p className="ai-footnote">
            ✦ Powered by Gemini AI · Verify important information
          </p>
        </aside>
      </main>

      {selectedProduct && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="product-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            <div className="modal-image">
              <img
                src={
                  selectedProduct.image_url ||
                  productImages[selectedProduct.name] ||
                  "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900"
                }
                alt={selectedProduct.name}
              />
            </div>

            <span className="product-brand">
              {selectedProduct.brand}
            </span>
            <h2>{selectedProduct.name}</h2>
            <strong className="modal-price">
              {money(selectedProduct.price)}
            </strong>
            <p>
              {selectedProduct.description ||
                "Product description is not available."}
            </p>
            <p>Stock: {selectedProduct.stock} units</p>

            {selectedProduct.specifications && (
              <div className="specifications">
                {Object.entries(selectedProduct.specifications).map(
                  ([key, value]) => (
                    <div key={key}>
                      <span>{key}</span>
                      <strong>{String(value)}</strong>
                    </div>
                  )
                )}
              </div>
            )}

            <button
              className="primary-button modal-button"
              onClick={() => askAboutProduct(selectedProduct)}
            >
              Ask AI about this product ↗
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
