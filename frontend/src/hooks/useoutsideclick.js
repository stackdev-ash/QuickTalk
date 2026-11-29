import { useEffect } from "react";

const useoutsideclick = (ref, cb) => {
    useEffect(() => {
        const handleoutsideclick = (event) => {
            if (ref.current && !ref.current.contains(event.target)) {
                cb()
            }
        }
        document.addEventListener("mousedown", handleoutsideclick);
        return () => {
            document.removeEventListener("mousedown", handleoutsideclick);
        }
    }, [ref, cb])
}

export default useoutsideclick;