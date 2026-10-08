const vendors = [
//vendor 1
    {
        id: 'my-restaurant',
        name: 'Leblanc',
        location: 'Mahallah Zubair, Block C',
        openHours: '7:00 am - 10:00 pm',
        isOpen: true,
        menu: [
            {
                id:'my-1',
                name: 'Curry Rice',
                description: 'Hot yet mild',
                price: 7.5,
                category: 'Rice',
                available: true
            },
            {
                id:'my-2',
                name: 'Spaghetti',
                description: 'Served with 4 meatballs and parmesan cheese',
                price: 6,
                category: 'Noodles',
                available: true
            },
            {
                id:'my-3',
                name: 'Coffee',
                description: 'Famous Coffee in town!',
                price: 2.5,
                category: 'Drinks',
                available: false
            },
        ],
        
    },

//vendor2    
{
        id: 'kafe-aminah',
        name: 'Kafe Mahallah Aminah',
        location: 'Mahallah Aminah, Ground Floor',
        openHours: '8:00 am - 9:00 pm',
        isOpen: true,
        menu: [
            {
                id:'ami-1',
                name: 'Nasi Ayam Penyet',
                description: 'Smashed fried chicken with sambal and rice',
                price: 9,
                category: 'Rice',
                available: true
            },
            {
                id:'ami-2',
                name: 'Air Bandung',
                description: 'Rose syrup with milk',
                price: 3,
                category: 'Drinks',
                available: true
            },

        ],
        
    },

]

export default vendors