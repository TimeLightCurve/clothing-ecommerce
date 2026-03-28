import Link from 'next/link'
import ProfileWithLogout from '../ProfileWithLogout'
import { User } from 'lucide-react'

const UserSection = ({ session }) => {
  return (
    <div>
      {session ? (
        <ProfileWithLogout />
      ) : (
        // <ul className="flex mx-0 mt-2 mr-4">
        //   <li className="px-2">
        //     <Button>
        //       <Link
        //         className="text-lg no-underline transition-all duration-300 hover:text-sky-500/90"
        //         href={"/signup"}
        //       >
        //         Sign Up
        //       </Link>
        //     </Button>
        //   </li>
        //   <li className="px-2">
        //     <Button variant="myButton">
        //       <Link
        //         className="text-lg text-gray-100 no-underline transition-all duration-300 hover:text-white"
        //         href={"/login"}
        //       >
        //         Login
        //       </Link>
        //     </Button>
        //   </li>
        // </ul>

        <Link
          className="text-lg no-underline transition-all duration-300 hover:text-sky-500/90"
          href={'/login'}
        >
          <User
            // onMouseEnter={() => setIsHovered(true)}
            // src={user?.image || "/profile.jpg"}
            // width={40}
            // height={40}
            className="size-5 md:size-6 rounded-full hover:border-2 border-emerald-500 transition-all duration-100"
            // alt="Profile Picture"
            // unoptimized
          />
        </Link>
      )}
    </div>
  )
}

export default UserSection
