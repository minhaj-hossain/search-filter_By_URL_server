

const express = require('express')
const cors = require('cors')
require('dotenv').config()
const { MongoClient, ServerApiVersion } = require('mongodb');


const app = express()
const port = process.env.PORT || 5000;
const uri = process.env.MONGODB_URI

app.use(cors())
app.use(express.json())

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});


// const products = [
//     { name: "Samsung Galaxy S24", price: 85000, category: "electronics", description: "Latest Samsung flagship" },
//     { name: "iPhone 15", price: 130000, category: "electronics", description: "Apple flagship phone" },
//     { name: "Wireless Earbuds", price: 3500, category: "electronics", description: "Bluetooth earbuds" },
//     { name: "Cotton T-Shirt", price: 800, category: "clothing", description: "Comfortable daily wear" },
//     { name: "Denim Jacket", price: 4500, category: "clothing", description: "Classic denim jacket" },
//     { name: "Running Shoes", price: 6000, category: "clothing", description: "Lightweight running shoes" },
//     { name: "JavaScript Book", price: 1200, category: "books", description: "Learn JS from scratch" },
//     { name: "React Handbook", price: 900, category: "books", description: "Complete React guide" },
// ]

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        const db = client.db('search_filter')
        const productsCollection = db.collection('products')

        app.get('/products', async (req, res) => {
            // if the frontend didn't send it, it will be undefined
            const q = req.query.q
            const category = req.query.category
            const minPrice = req.query.minPrice
            const maxPrice = req.query.maxPrice

            // console.log("Search term:", q)
            // console.log("Category:", category)
            // console.log("Min price:", minPrice)
            // console.log("Max price:", maxPrice)
            const filter = {}

            // if (q) {
            //     filter.name = {
            //         $regex: q,
            //         $options: 'i'
            //     }
            // }

            if (q) {
                filter.$or = [
                    {
                        name: { $regex: q, $options: 'i' }
                    },
                    {
                        description: { $regex: q, $options: 'i' }
                    }
                ]
            }


            if (category) {
                filter.category = category
            }

            if (minPrice || maxPrice) {
                filter.price = {}

                if (minPrice) {
                    filter.price.$gte = Number(minPrice)
                }

                if (maxPrice) {
                    filter.price.$lte = Number(maxPrice)
                }
            }


            const result = await productsCollection.find(filter).toArray();

            res.json(result)

        })

        // const result = await productsCollection.insertMany(products)
        // console.log(result)

        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})