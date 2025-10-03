import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- MOCK DATA & CONFIGURATION ---
const FURNITURE_CATALOG = [
    { id: 1, name: 'Modern Sofa', category: 'Sofas', price: 150, premium: false, url: 'https://placehold.co/150x80/7c3aed/white?text=Sofa' },
    { id: 2, name: 'Glass Coffee Table', category: 'Tables', price: 75, premium: false, url: 'https://placehold.co/90x50/a78bfa/white?text=Table' },
    { id: 3, name: 'Plush Armchair', category: 'Chairs', price: 100, premium: false, url: 'https://placehold.co/70x70/8b5cf6/white?text=Chair' },
    { id: 4, name: 'Abstract Rug', category: 'Rugs', price: 50, premium: false, url: 'https://placehold.co/200x140/c4b5fd/white?text=Rug' },
    { id: 5, name: 'Tall Floor Lamp', category: 'Lighting', price: 60, premium: false, url: 'https://placehold.co/40x160/6d28d9/white?text=Lamp' },
    { id: 6, name: 'Oak Bookshelf', category: 'Storage', price: 120, premium: false, url: 'https://placehold.co/100x180/5b21b6/white?text=Shelf' },
    { id: 7, name: 'Potted Plant', category: 'Decor', price: 30, premium: false, url: 'https://placehold.co/50x60/a78bfa/white?text=Plant' },
    { id: 8, name: 'Limited Ed. Chair', category: 'Chairs', price: 50, premium: true, url: 'https://placehold.co/70x70/fbbf24/black?text=Gold+Chair' },
    { id: 9, name: 'Velvet Ottoman', category: 'Chairs', price: 25, premium: true, url: 'https://placehold.co/60x40/f59e0b/white?text=Ottoman' },
    { id: 10, name: 'Artist Painting', category: 'Decor', price: 200, premium: true, url: 'https://placehold.co/100x100/facc15/black?text=Art' },
];

const DAILY_CHALLENGE = {
    title: "Sunset Reading Nook",
    description: "Design a cozy and warm space perfect for settling in with a good book as the sun goes down.",
    requirements: "Must use at least 1 item from the 'Lighting' and 'Sofas' categories.",
    entryFee: 50,
};

const INITIAL_COINS = 500;
const INITIAL_GEMS = 25;
const VOTE_REWARD = 10;

// --- HELPER COMPONENTS ---

const Icon = ({ name, className }) => {
    const icons = {
        coin: <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" />,
        gem: <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345h5.364c.518 0 .734.654.372 1.01l-4.36 3.162a.563.563 0 00-.182.557l1.636 5.028a.563.563 0 01-.84.61l-4.72-3.442a.563.563 0 00-.652 0l-4.72 3.442a.563.563 0 01-.84-.61l1.636-5.028a.563.563 0 00-.182-.557l-4.36-3.162a.563.563 0 01.372-1.01h5.364a.563.563 0 00.475-.345L11.48 3.5z" />,
        close: <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />,
    };
    return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>{icons[name]}</svg>;
};

const Header = ({ coins, gems, setScreen }) => (
    <header className="w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm p-4 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 fixed top-0 left-0 z-40">
        <h1 onClick={() => setScreen('home')} className="text-2xl font-bold text-purple-600 dark:text-purple-400 cursor-pointer">Chroma Clash</h1>
        <div className="flex items-center space-x-4">
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
                <Icon name="coin" className="w-6 h-6 text-yellow-500 mr-2" />
                <span className="font-semibold text-lg text-gray-800 dark:text-gray-200">{coins}</span>
            </div>
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
                <Icon name="gem" className="w-6 h-6 text-teal-400 mr-2" />
                <span className="font-semibold text-lg text-gray-800 dark:text-gray-200">{gems}</span>
            </div>
        </div>
    </header>
);

const Modal = ({ title, children, onClose }) => (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-6 relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                <Icon name="close" className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-center mb-4 text-gray-800 dark:text-gray-200">{title}</h2>
            <div>{children}</div>
        </div>
    </div>
);


// --- MAIN SCREENS ---

const HomeScreen = ({ setScreen, lastResult, submittedDesigns }) => (
    <div className="w-full max-w-4xl mx-auto">
        {lastResult && (
            <div className="bg-purple-100 dark:bg-purple-900/50 border border-purple-300 dark:border-purple-700 text-purple-800 dark:text-purple-200 p-4 rounded-xl mb-6 text-center">
                <h3 className="font-bold text-lg">Last Challenge Results!</h3>
                <p>Your design "{lastResult.title}" scored {lastResult.score.toFixed(1)} ★</p>
                <p>You earned +{lastResult.rewards.coins} Coins and +{lastResult.rewards.gems} Gems!</p>
            </div>
        )}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Today's Challenge</h2>
            <h3 className="text-3xl font-bold text-purple-600 dark:text-purple-400 my-2">{DAILY_CHALLENGE.title}</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-2">{DAILY_CHALLENGE.description}</p>
            <p className="text-sm bg-gray-100 dark:bg-gray-700 p-2 rounded-md text-gray-700 dark:text-gray-300">
                <strong>Requires:</strong> {DAILY_CHALLENGE.requirements}
            </p>
            <button onClick={() => setScreen('design')} className="mt-6 w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-transform transform hover:scale-105">
                Start Designing! (Entry: {DAILY_CHALLENGE.entryFee} Coins)
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
                <h3 className="text-2xl font-bold mb-4 text-center text-gray-800 dark:text-gray-200">Get Rewards!</h3>
                <p className="text-center text-gray-600 dark:text-gray-400 mb-4">Vote on other designs to earn coins and get your results faster.</p>
                <button onClick={() => setScreen('voting')} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg text-lg transition-transform transform hover:scale-105">
                    Go Vote
                </button>
            </div>
             <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
                <h3 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-200">My Submissions</h3>
                {submittedDesigns.length > 0 ? (
                    <div className="space-y-2">
                        {submittedDesigns.map((design, index) => (
                            <div key={index} className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                                <p className="font-semibold text-gray-800 dark:text-gray-200">{design.title}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Status: Awaiting results...</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 mt-4">You haven't submitted any designs yet.</p>
                )}
            </div>
        </div>
    </div>
);


const DesignScreen = ({ setScreen, coins, gems, setCoins, setGems, setLastResult, setSubmittedDesigns }) => {
    const [inventory] = useState(FURNITURE_CATALOG);
    const [placedItems, setPlacedItems] = useState([]);
    const [activeDrag, setActiveDrag] = useState(null);
    const roomRef = useRef(null);

    const handleAddItem = (item) => {
        const newItem = { ...item, instanceId: Date.now(), x: 150, y: 150 };
        setPlacedItems([...placedItems, newItem]);
    };
    
    const handleDragStart = (e, instanceId) => {
        e.preventDefault();
        const roomBounds = roomRef.current.getBoundingClientRect();
        const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;
        const targetItem = placedItems.find(i => i.instanceId === instanceId);
        
        const offsetX = clientX - roomBounds.left - targetItem.x;
        const offsetY = clientY - roomBounds.top - targetItem.y;

        setActiveDrag({ instanceId, offsetX, offsetY });
    };

    const handleDrag = useCallback((e) => {
        if (!activeDrag) return;
        e.preventDefault();
        const roomBounds = roomRef.current.getBoundingClientRect();
        const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;
        
        let newX = clientX - roomBounds.left - activeDrag.offsetX;
        let newY = clientY - roomBounds.top - activeDrag.offsetY;

        // Constrain to room bounds
        newX = Math.max(0, Math.min(newX, roomBounds.width - 60)); // 60 is approx item width
        newY = Math.max(0, Math.min(newY, roomBounds.height - 60)); // 60 is approx item height

        setPlacedItems(prev => prev.map(item =>
            item.instanceId === activeDrag.instanceId ? { ...item, x: newX, y: newY } : item
        ));
    }, [activeDrag]);


    const handleDragEnd = useCallback(() => {
        setActiveDrag(null);
    }, []);

    useEffect(() => {
        window.addEventListener('mousemove', handleDrag);
        window.addEventListener('mouseup', handleDragEnd);
        window.addEventListener('touchmove', handleDrag, { passive: false });
        window.addEventListener('touchend', handleDragEnd);

        return () => {
            window.removeEventListener('mousemove', handleDrag);
            window.removeEventListener('mouseup', handleDragEnd);
            window.removeEventListener('touchmove', handleDrag);
            window.removeEventListener('touchend', handleDragEnd);
        };
    }, [handleDrag, handleDragEnd]);

    const handleSubmit = () => {
        // Simple validation
        const hasSofa = placedItems.some(item => item.category === 'Sofas');
        const hasLamp = placedItems.some(item => item.category === 'Lighting');

        if (coins < DAILY_CHALLENGE.entryFee) {
            alert("Not enough coins to enter!");
            return;
        }

        if (!hasSofa || !hasLamp) {
            alert(`Requirement not met: ${DAILY_CHALLENGE.requirements}`);
            return;
        }
        
        setCoins(c => c - DAILY_CHALLENGE.entryFee);
        
        // Simulate results
        const score = 3.5 + Math.random() * 1.5; // Score between 3.5 and 5.0
        const coinReward = Math.floor(50 + Math.random() * 150);
        const gemReward = score > 4.5 ? Math.floor(5 + Math.random() * 10) : 0;
        
        setLastResult({
            title: DAILY_CHALLENGE.title,
            score: score,
            rewards: { coins: coinReward, gems: gemReward },
        });

        setSubmittedDesigns(prev => [...prev, {title: DAILY_CHALLENGE.title, placedItems}]);

        // Reward the user immediately for this simulation
        setCoins(c => c + coinReward);
        setGems(g => g + gemReward);
        
        setScreen('home');
    };

    return (
        <div className="flex flex-col md:flex-row h-[calc(100vh-80px)] w-full gap-4">
            {/* Inventory Sidebar */}
            <div className="w-full md:w-72 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg overflow-y-auto flex-shrink-0">
                <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Inventory</h3>
                <div className="grid grid-cols-2 gap-4">
                    {inventory.map(item => (
                        <div key={item.id} onClick={() => handleAddItem(item)} className="cursor-pointer bg-gray-100 dark:bg-gray-700 p-2 rounded-lg text-center hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors">
                            <img src={item.url} alt={item.name} className="mx-auto h-16 object-contain mb-2"/>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{item.name}</p>
                            {item.premium && <span className="text-xs text-yellow-500 font-bold">PREMIUM</span>}
                        </div>
                    ))}
                </div>
            </div>
            {/* Design Room */}
            <div className="flex-grow bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg flex flex-col">
                <div className="mb-4">
                     <h2 className="text-2xl font-bold text-purple-600 dark:text-purple-400">{DAILY_CHALLENGE.title}</h2>
                     <p className="text-sm text-gray-500 dark:text-gray-400">{DAILY_CHALLENGE.requirements}</p>
                </div>
                <div ref={roomRef} className="relative flex-grow bg-gray-200 dark:bg-gray-700 rounded-lg bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]">
                    {placedItems.map(item => (
                         <div
                            key={item.instanceId}
                            onMouseDown={(e) => handleDragStart(e, item.instanceId)}
                            onTouchStart={(e) => handleDragStart(e, item.instanceId)}
                            className="absolute cursor-grab active:cursor-grabbing"
                            style={{ left: `${item.x}px`, top: `${item.y}px` }}
                        >
                            <img src={item.url} alt={item.name} className="pointer-events-none w-auto h-auto max-w-none max-h-none"/>
                        </div>
                    ))}
                </div>
                 <div className="mt-4 flex space-x-4">
                    <button onClick={handleSubmit} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg">Submit Design</button>
                    <button onClick={() => setPlacedItems([])} className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg">Clear Room</button>
                 </div>
            </div>
        </div>
    );
};

const VotingScreen = ({ setScreen, setCoins }) => {
    const [key, setKey] = useState(0); // To force re-render

    const handleVote = () => {
        setCoins(c => c + VOTE_REWARD);
        setKey(k => k + 1); // Change key to re-render designs
    };
    
    // Function to generate a random design for voting
    const generateRandomDesign = (seed) => {
        const items = [];
        const numItems = 3 + Math.floor(Math.random() * 4); // 3 to 6 items
        for (let i = 0; i < numItems; i++) {
            const item = FURNITURE_CATALOG[Math.floor(Math.random() * FURNITURE_CATALOG.length)];
            items.push({
                ...item,
                x: Math.random() * 80 + 10, // in %
                y: Math.random() * 80 + 10, // in %
                width: 10 + Math.random() * 20, // in %
                height: 10 + Math.random() * 20, // in %
            });
        }
        return items;
    };

    return (
        <div className="w-full max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-2 text-gray-800 dark:text-gray-200">Which design is better?</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Vote to earn {VOTE_REWARD} coins!</p>
            <div key={key} className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                {[1, 2].map(i => (
                    <div key={i} onClick={handleVote} className="cursor-pointer bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg hover:ring-4 hover:ring-teal-400 transition-all transform hover:scale-105">
                         <div className="relative h-96 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]">
                             {generateRandomDesign(i).map((item, index) => (
                                 <img 
                                    key={index}
                                    src={item.url}
                                    className="absolute"
                                    style={{
                                        left: `${item.x}%`,
                                        top: `${item.y}%`,
                                        width: `${item.width}%`,
                                        height: 'auto'
                                    }}
                                    alt="furniture"
                                 />
                             ))}
                         </div>
                    </div>
                ))}
            </div>
             <button onClick={() => setScreen('home')} className="mt-8 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg">
                Back to Home
            </button>
        </div>
    );
};

// --- APP ---

export default function App() {
    const [screen, setScreen] = useState('home'); // 'home', 'design', 'voting'
    const [coins, setCoins] = useState(INITIAL_COINS);
    const [gems, setGems] = useState(INITIAL_GEMS);
    const [lastResult, setLastResult] = useState(null);
    const [submittedDesigns, setSubmittedDesigns] = useState([]);
    const [showAdModal, setShowAdModal] = useState(false);
    
    useEffect(() => {
        // Show a rewarded ad modal on first load for simulation
        const timer = setTimeout(() => setShowAdModal(true), 2000);
        return () => clearTimeout(timer);
    }, []);

    const watchAd = () => {
        setCoins(c => c + 100);
        setShowAdModal(false);
    }
    
    const renderScreen = () => {
        switch (screen) {
            case 'design':
                return <DesignScreen setScreen={setScreen} coins={coins} gems={gems} setCoins={setCoins} setGems={setGems} setLastResult={setLastResult} setSubmittedDesigns={setSubmittedDesigns} />;
            case 'voting':
                return <VotingScreen setScreen={setScreen} setCoins={setCoins} />;
            case 'home':
            default:
                return <HomeScreen setScreen={setScreen} lastResult={lastResult} submittedDesigns={submittedDesigns} />;
        }
    };

    return (
        <div className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen font-sans">
            <Header coins={coins} gems={gems} setScreen={setScreen} />
            <main className="pt-24 pb-8 px-4">
                {renderScreen()}
            </main>
             {showAdModal && (
                <Modal title="Claim Daily Reward!" onClose={() => setShowAdModal(false)}>
                    <div className="text-center">
                        <p className="text-gray-600 dark:text-gray-400 mb-4">Watch a short ad to get a bonus 100 Coins!</p>
                        <button onClick={watchAd} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg text-lg">
                            Watch Ad
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}
