// frontend/src/components/FoodList.jsx

const CATEGORY_ICONS = {
  legumes:    "🫘",
  grains:     "🌾",
  vegetables: "🥦",
  seeds:      "🌱",
  dairy:      "🥛",
  nuts:       "🥜",
  protein:    "🍗",
  fruits:     "🍎",
};

function FoodList({ foods }) {
  return (
    <div style={styles.card}>

      <h3 style={styles.title}>🍽️ Today's Recommended Foods</h3>
      <p style={styles.subtitle}>{foods.length} foods selected for your profile</p>

      <div style={styles.grid}>
        {foods.map((food, index) => (
          <div key={index} style={styles.foodCard}>

            {/* Icon + Name */}
            <div style={styles.foodHeader}>
              <span style={styles.foodIcon}>
                {CATEGORY_ICONS[food.category] || "🥗"}
              </span>
              <div>
                <div style={styles.foodName}>{food.name}</div>
                <div style={styles.foodCategory}>{food.category}</div>
              </div>
            </div>

            {/* Benefit */}
            <p style={styles.benefit}>{food.benefit}</p>

          </div>
        ))}
      </div>

    </div>
  );
}

const styles = {
  card: {
    background: "white",
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  title: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1b5e20",
    margin: "0 0 4px",
  },
  subtitle: {
    fontSize: "13px",
    color: "#888",
    margin: "0 0 20px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "14px",
  },
  foodCard: {
    background: "#f9fbe7",
    borderRadius: "12px",
    padding: "16px",
    border: "1px solid #dcedc8",
    transition: "transform 0.2s",
  },
  foodHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "8px",
  },
  foodIcon: {
    fontSize: "28px",
  },
  foodName: {
    fontWeight: "700",
    fontSize: "14px",
    color: "#2e7d32",
  },
  foodCategory: {
    fontSize: "11px",
    color: "#888",
    textTransform: "capitalize",
  },
  benefit: {
    fontSize: "12px",
    color: "#555",
    margin: 0,
    lineHeight: "1.5",
  },
};

export default FoodList;