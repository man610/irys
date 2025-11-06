import { Outlet } from "react-router-dom";
import HeaderComp from "./Header";

export function HeaderLayout() {
  return (
    <>
      <HeaderComp />
      <Outlet />
    </>
  );
}
