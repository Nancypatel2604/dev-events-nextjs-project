import Link from "next/link";

const Home = () => {
    return (
        <main className="relative min-h-screen bg-black flex items-center justify-center overflow-hidden">

            {/* Blur Background */}
            <div className="absolute inset-0">
                <div className="absolute top-10 left-10 h-96 w-96 rounded-full bg-green-500/20 blur-[120px]" />
                <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />
            </div>

            {/* Content */}
            <section className="relative z-10 text-center text-white">

                <h1 className="text-5xl font-bold mb-5">
                    Welcome to DevEvents
                </h1>

                <p className="text-xl text-gray-400 mb-10">
                    Discover and book developer events
                </p>


                <div className="flex flex-col sm:flex-row gap-5 justify-center">

                    <Link
                        href="/sign-in"
                        className="px-8 py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition"
                    >
                        Existing User - Sign In
                    </Link>


                    <Link
                        href="/sign-up"
                        className="px-8 py-3 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md text-white font-semibold hover:bg-white hover:text-black transition"
                    >
                        New User - Sign Up
                    </Link>

                </div>

            </section>

        </main>
    );
};

export default Home;
