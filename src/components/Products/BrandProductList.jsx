import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { FaShoppingCart, FaCheck } from "react-icons/fa";
import { addProductToCart, getBrandProductId, getCartItems } from "../../utils/cart";

/**
 * Renders every product series for a brand inside a Details modal,
 * giving each individual product its own Add to Cart button.
 */
const BrandProductList = ({ brand, columns = 1, onAdded }) => {
  const [quantities, setQuantities] = useState({});
  const [justAddedId, setJustAddedId] = useState(null);

  const syncQuantities = () => {
    const items = getCartItems();
    const map = {};
    items.forEach((item) => {
      map[item.id] = item.quantity || 1;
    });
    setQuantities(map);
  };

  useEffect(() => {
    syncQuantities();
    window.addEventListener("cartUpdated", syncQuantities);
    window.addEventListener("storage", syncQuantities);
    return () => {
      window.removeEventListener("cartUpdated", syncQuantities);
      window.removeEventListener("storage", syncQuantities);
    };
  }, [brand?.id]);

  const handleAdd = (product) => {
    try {
      const added = addProductToCart(brand, product);
      setJustAddedId(added.id);
      window.setTimeout(() => {
        setJustAddedId((curr) => (curr === added.id ? null : curr));
      }, 1500);
      if (onAdded) onAdded(added);
    } catch (err) {
      console.error("Failed to add product to cart:", err);
    }
  };

  const containerClass =
    columns === 2 ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "space-y-4";

  return (
    <div className={containerClass}>
      {brand.products.map((prod, idx) => {
        const itemId = getBrandProductId(brand, prod);
        const qtyInCart = quantities[itemId] || 0;
        const isJustAdded = justAddedId === itemId;

        return (
          <div
            key={itemId || idx}
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-primary/50 transition-colors flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                <h5 className="text-base font-bold text-slate-900">
                  {prod.series}
                </h5>
                <span className="text-xs font-semibold text-primary bg-blue-50 px-2.5 py-0.5 rounded-md inline-block w-fit">
                  {prod.headline}
                </span>
              </div>

              <p className="text-left text-sm text-slate-600 font-normal leading-relaxed mb-3">
                {prod.details}
              </p>

              {prod.specs && (
                <div className="flex flex-wrap gap-2 pt-2.5 border-t border-slate-100">
                  {prod.specs.map((spec, sIdx) => (
                    <span
                      key={sIdx}
                      className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs font-semibold text-slate-500">
                {qtyInCart > 0 ? (
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md inline-flex items-center gap-1.5">
                    <FaCheck size={10} /> In Inquiry Cart ({qtyInCart})
                  </span>
                ) : (
                  <span>Available for quotation</span>
                )}
              </span>

              <button
                type="button"
                onClick={() => handleAdd(prod)}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl shadow-2xs transition-all cursor-pointer whitespace-nowrap ${
                  isJustAdded
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-primary hover:bg-primaryHover text-white"
                }`}
              >
                {isJustAdded ? (
                  <>
                    <FaCheck size={12} />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <FaShoppingCart size={13} />
                    <span>{qtyInCart > 0 ? "Add Another" : "Add to Cart"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

BrandProductList.propTypes = {
  brand: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    image: PropTypes.string,
    description: PropTypes.string,
    products: PropTypes.arrayOf(
      PropTypes.shape({
        series: PropTypes.string.isRequired,
        headline: PropTypes.string,
        details: PropTypes.string,
        specs: PropTypes.arrayOf(PropTypes.string),
      })
    ).isRequired,
  }).isRequired,
  columns: PropTypes.oneOf([1, 2]),
  onAdded: PropTypes.func,
};

export default BrandProductList;
