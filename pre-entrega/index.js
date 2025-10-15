const [,, method, resource, ...params] = process.argv;
const API_BASE_URL = 'https://fakestoreapi.com/';

const dataAPI = async (endpoint, options = {} ) => {
  try{
    const response = await fetch(`${API_BASE_URL}${endpoint}`,options);
    if(!response.ok) {
      throw new Error(`❌ HTTP error! status: ${response.status} - ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  }
  catch(error){
    console.error('❌ Error:', error);
  }
}

async function getProducts(){
  const products = await dataAPI('products');
  console.log(products);
  /* Podria pedir que meme imprima el objeto pasandole el metodo stringify, 
     que imprima todos los valores pasandole null (que no filtre por ninguna clave),
     y que identacion quiero... quedaria algo asi:

     console.log(JSON.stringify(products, null, 2));
  */
}

async function getProductById(id){
  if(!id) return console.error('❌ Error: ID de producto es requerido');
  if(isNaN(id)) return console.error('❌ Error: El ID debe ser un número');

  const product = await dataAPI(`products/${id}`);
  console.log(product);
}

async function createProduct(title, price, description, category, image = null){
  if(!title || !price || !description || !category) 
    return console.error('❌ Error: Todos los campos del producto son requeridos - Titulo, Precio, Descripcion, Categoria, Imagen (solo la imagen es opcional)');
  
  const newProduct = {
    title,
    price: parseFloat(price),
    description,
    category,
    image
  };

  const createdProduct = await dataAPI('products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(newProduct)
  });

  console.log('Producto creado:', createdProduct);
}

async function updateProduct(id, title, price, description, category, image = null){
  if(!id || isNaN(id) || !title || !price || !description || !category) 
    return console.error('❌ Error: Todos los campos del producto son requeridos - ID, Titulo, Precio, Descripcion, Categoria, Imagen (solo la imagen es opcional)');
  if(isNaN(id)) return console.error('❌ Error: El ID debe ser un número');
  
  const updatedProductData = {
    title,
    price: parseFloat(price),
    description,
    category,
    image
  };

  const updatedProduct = await dataAPI(`products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updatedProductData)
  });

  console.log('Producto actualizado:', updatedProduct);
}

async function deleteProduct(id){
  if(!id) return console.error('❌ Error: ID de producto es requerido');
  if(isNaN(id)) return console.error('❌ Error: El ID debe ser un número');
  
  const deletedProduct = await dataAPI(`products/${id}`, {
    method: 'DELETE'
  });

  console.log('Producto borrado:', deletedProduct);
}

function showHelp(){
  console.log(`
    -----------------------------------------------------
    Manual de uso del gestor de productos (FakeStoreAPI):
    -----------------------------------------------------

    Comandos disponibles:
    1. Listar todos los productos:
       npm run start GET products

    2. Obtener un producto por ID:
       npm run start GET product <id>
       Ej: npm run start GET product <id>

    3. Crear un nuevo producto:
       npm run start POST product "<title>" <price> "<description>" "<category>" "<image>"
       Ej: npm run start POST product "Cuchillo asador" 150000 "Hoja de acero al carbon de 25cm y cabo de asta de ciervo" "Cuchillos"

    4. Actualizar un producto existente:
       npm run start UPDATE product <id> "<title>" <price> "<description>" "<category>" "<image>"
       Ej: npm run start UPDATE product 138 "Cuchillo asador" 150000 "Hoja de acero al carbon de 30cm y cabo de asta de ciervo" "Cuchillos" "https://acdn-us.mitiendanube.com/stores/001/177/877/products/whatsapp-image-2023-12-21-at-11-13-47-6-f78a4c935f20ddce0917037121911062-1024-1024.jpeg"

    5. Borrar un producto por ID:
       npm run start DELETE product <id>
       Ej: npm run start DELETE product 138

    IMPORTANTE: Asegúrate de usar comillas para los parámetros que contienen espacios.
    `)
}

async function processCommand() {
  if(!method || !resource){
    console.error('Error: Metodo y recurso son requeridos');
    showHelp();
    process.exit(1);
  } else {
    const httpMethod = method.toUpperCase()
    const resourceLower = resource.toLowerCase()
  
    switch(httpMethod){
      case 'GET':
        if(resourceLower === 'products'){
          await getProducts();
        } else if(resourceLower === 'product' && params){
          const [id] = params[0];
          await getProductById(id);
        } else {
          console.error('❌ Error: Resource y/o ID desconocido para método GET');
          process.exit(1);
        }
        break;
      case 'POST':
        if(resourceLower === 'product'){
          const [title, price, description, category, image] = params;
          await createProduct(title, price, description, category, image);
        } else {
          console.error('❌ Error: Resource desconocido para método CREATE');
          process.exit(1);
        }
        break;
      case 'UPDATE':
        if(resourceLower === 'product'){
          const [id, title, price, description, category, image] = params;
          await updateProduct(id, title, price, description, category, image);
        } else {
          console.error('❌ Error: Resource y/o ID desconocido para método UPDATE');
          process.exit(1);
        }
        break;
      case 'DELETE':
        if(resourceLower === 'product' && params){
          const [id] = params;
          await deleteProduct(id);
        } else {
          console.error('❌ Error: Resource y/o ID desconocido para método DELETE');
          process.exit(1);
        }
        break;
      default:
        console.error('❌ Error: Método desconocido');
        process.exit(1);
    }
  }
}

processCommand()

/* 
Comandos disponibles:

  1. Listar todos los productos:
      npm run start GET products

  2. Obtener un producto por ID:
      npm run start GET product <id>

  3. Crear un nuevo producto:
      npm run start POST product "<title>" <price> "<description>" "<category>" "<image>"

  4. Actualizar un producto existente:
      npm run start UPDATE product <id> "<title>" <price> "<description>" "<category>" "<image>"

  5. Borrar un producto por ID:
      npm run start DELETE product <id>

IMPORTANTE: Asegúrate de usar comillas para los parámetros que contienen espacios.
*/