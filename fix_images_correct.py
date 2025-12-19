import json

# Read the products.json file
with open('data/products.json', 'r', encoding='utf-8') as f:
    products = json.load(f)

# CORRECT FIX: 1.jpg is the PC build, NOT boxes!
# The previous script had it backwards
for product in products:
    product_id = product['id']
    base_path = f"/images/products/{product_id}"
    
    # Set main image to 1.jpg (the actual PC build)
    product['image'] = f"{base_path}/1.jpg"
    
    # Ensure images array starts with 1.jpg and includes all photos
    if product.get('images') and len(product['images']) > 0:
        # Get all unique images
        all_images = list(dict.fromkeys(product['images']))
        
        # Ensure 1.jpg is first
        if f"{base_path}/1.jpg" in all_images:
            all_images.remove(f"{base_path}/1.jpg")
        
        # Rebuild with 1.jpg first
        product['images'] = [f"{base_path}/1.jpg"] + all_images
    else:
        # If no images array, create one with 1.jpg
        product['images'] = [f"{base_path}/1.jpg"]

# Write back to file
with open('data/products.json', 'w', encoding='utf-8') as f:
    json.dump(products, f, ensure_ascii=False, indent=2)

print(f"CORRECTED {len(products)} products - 1.jpg (PC builds) now set as main image!")
