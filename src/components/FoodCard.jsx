function FoodCard({ product }) {
  return (
    <div style={{ border: "1px solid black", margin: "10px", padding: "10px" }}>
      <h3>{product.product_name}</h3>
      <p>{product.brands}</p>

      <img
        src={product.image_small_url}
        alt="food"
        width="100"
        onError={(e) => (e.target.style.display = "none")}
      />

      <p>Calories: {product.nutriments?.["energy-kcal_100g"]}</p>
      <p>Protein: {product.nutriments?.proteins_100g}</p>
      <p>Carbs: {product.nutriments?.carbohydrates_100g}</p>
    </div>
  );
}

export default FoodCard;
