import json
import os

# Read the products.json file
with open('data/products.json', 'r', encoding='utf-8') as f:
    products = json.load(f)

# Fix each product
for product in products:
    # Check if the main image is 1.jpg (boxes photo)
    if product['image'].endswith('/1.jpg'):
        product_id = product['id']
        base_path = f"/images/products/{product_id}"
        
        # Change main image to 2.jpg (PC build)
        product['image'] = f"{base_path}/2.jpg"
        
        # Ensure images array starts with 2.jpg and includes 1.jpg at the end
        if product.get('images') and len(product['images']) > 0:
            # Remove 1.jpg if it's already in the array
            product['images'] = [img for img in product['images'] if not img.endswith('/1.jpg')]
            
            # Add 1.jpg at the end (as components reference photo)
            product['images'].append(f"{base_path}/1.jpg")
        else:
            # If no images array, create one
            product['images'] = [f"{base_path}/2.jpg", f"{base_path}/1.jpg"]

# Write back to file
with open('data/products.json', 'w', encoding='utf-8') as f:
    json.dump(products, f, ensure_ascii=False, indent=2)

print(f"Fixed {len(products)} products - main images now show PC builds instead of boxes!")
