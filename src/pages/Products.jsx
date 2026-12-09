import React, { useState, useEffect } from "react";
import { ShoppingBag, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import "./pages.css";
import "./Products.css";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/products")
      .then((res) => {
        setProducts(res.data?.products || []);
      })
      .catch((err) => {
        setError(err.message || "Unable to load products.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div
      className="page-enter"
      style={{
        background: "var(--earth-50)",
        minHeight: "100vh",
        padding: "80px 0",
      }}
    >
      <div className="container">
        <div className="section-center">
          <h1 className="section-title" style={{ fontSize: "2.5rem" }}>
            Our Premium Products
          </h1>
          <p className="section-desc">
            Export-quality dehydrated vegetables and powders prepared in our
            state-of-the-art facility, ensuring unmatched flavor and hygiene.
          </p>
        </div>

        {loading && (
          <p className="section-desc" style={{ textAlign: "center" }}>
            Loading products…
          </p>
        )}

        {error && (
          <p className="section-desc" style={{ textAlign: "center", color: "#991b1b" }}>
            {error}
          </p>
        )}

        <div className="products-grid">
          {products.map((p) => (
            <div key={p.id} className="product-card card-hover">
              <div className="product-card__img-wrap">
                <div className="product-card__img-overlay" />
                <img
                  src={p.image_url || p.image}
                  alt={p.name}
                  className="product-card__img"
                />
                <div className="product-card__badge">
                  <ShoppingBag size={15} style={{ marginRight: 6 }} />
                  Wholesale / Bulk
                </div>
              </div>
              <div className="product-card__body">
                <h3 className="product-card__name">{p.name}</h3>
                <p className="product-card__desc">{p.description}</p>
                <div className="product-card__details">
                  <div>
                    <h4 className="product-card__detail-heading">Key Features</h4>
                    <ul className="product-card__feature-list">
                      {(p.features || []).map((f, j) => (
                        <li key={j} className="product-card__feature-item">
                          <span className="product-card__dot">•</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="product-card__detail-heading">Primary Uses</h4>
                    <p className="product-card__uses">{p.uses}</p>
                  </div>
                </div>
                <div className="product-card__footer">
                  <Link to="/contact" className="product-card__link">
                    Request Quote for {p.name.split(" ")[0]}
                    <ChevronRight size={18} style={{ marginLeft: 4 }} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Products;
