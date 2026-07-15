import Link from "next/link";
import Image from "next/image";

const Navbar = () => {
    return (
        <header>
            <nav>
                <link href="/" className="logo">
                    <Image src="/icons/logo.png" alt="Logo" width={24} height={24} />
                    <p>DevEvent</p>
                </link>
                <ul>
                    <Link href="/">Home</Link>
                    <Link href="/">Events</Link>
                    <Link href="/bookings">Bookings</Link>
                    <Link href="/">Create Event</Link>
                </ul>
            </nav>
        </header>
    )
}
export default Navbar
