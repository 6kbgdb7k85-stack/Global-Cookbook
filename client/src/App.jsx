import { AccountCircle } from "@mui/icons-material";
import {
  AppBar,
  Backdrop,
  Box,
  CircularProgress,
  Container,
  IconButton,
  Menu,
  MenuItem,
  ThemeProvider,
  Toolbar,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import useFetch from "./common/utils/useFetch";
import AlertWrapper from "./common/components/AlertWrapper";
import { cookbookTheme } from "./common/styling/themes";

function App() {
  const [user, setUser] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [appLoading, setAppLoading] = useState([]);

  const {
    response: session,
    loading: sessionLoading,
    error: sessionError,
    runFetch: getSession,
  } = useFetch("me");

  const navigate = useNavigate();

  useEffect(() => {
    if (session) {
      setUser(session);
    }
  }, [session]);

  useEffect(() => {
    addRemoveLoading("session", sessionLoading);
  }, [sessionLoading]);

  useEffect(() => {
    if (sessionError) {
      navigate("/");
      setUser(null);
      localStorage.removeItem("token");
    }
  }, [sessionError]);

  useEffect(() => {
    if (alerts.length === 0) return;
    const intervalId = setInterval(() => {
      setAlerts((prevState) =>
        prevState
          .map((alert) => ({
            ...alert,
            timeRemaining: alert.timeRemaining - 1,
          }))
          .filter((alert) => alert.timeRemaining > 0),
      );
    }, 1000);

    return () => clearInterval(intervalId);
  }, [alerts.length]);

  function addRemoveLoading(process, loading) {
    if (loading) {
      setAppLoading((prevLoading) => [...prevLoading, process]);
    } else {
      setAppLoading((prevLoading) =>
        prevLoading.filter((item) => item !== process),
      );
    }
  }

  function addAlert(alert) {
    setAlerts((prevAlerts) => [...prevAlerts, alert]);
  }

  function toggleMenu(e = {}) {
    setMenuAnchor(menuAnchor ? false : e.currentTarget);
  }

  function logout() {
    navigate("/");
    setUser(null);
    localStorage.removeItem("token");
    setMenuAnchor(false);
  }

  return (
    <ThemeProvider theme={cookbookTheme}>
      <Backdrop
        open={appLoading.length > 0}
        sx={(theme) => ({ color: "#fff", zIndex: theme.zIndex.drawer + 1 })}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
      <Container
        maxWidth={"fixed"}
        sx={(theme) => ({
          backgroundColor: theme.palette.background.default,
          height:"100dvh",
          minHeight: 0,
          padding: "0 !important",
          display:"flex",
          flexDirection:"column",
          overflow:"hidden"
        })}
      >
          <AppBar position="static">
            <Toolbar>
              <Typography
                variant="h3"
                sx={{ flexGrow: 1 }}
                onClick={() => navigate("/")}
                sx={{
                  ":hover": { cursor: "pointer" },
                }}
              >
                Global Cookbook
              </Typography>
              {user && (
                <Box sx={{ textAlign: "right", flexGrow: 1 }}>
                  <IconButton color="inherit" size="large" onClick={toggleMenu}>
                    <AccountCircle fontSize="inherit" />
                  </IconButton>
                  <Menu
                    anchorEl={menuAnchor}
                    open={Boolean(menuAnchor)}
                    onClose={toggleMenu}
                  >
                    <MenuItem
                      onClick={() => {
                        setMenuAnchor(false);
                        navigate("/profile");
                      }}
                    >
                      Profile
                    </MenuItem>
                    <MenuItem onClick={logout}>Logout</MenuItem>
                  </Menu>
                </Box>
              )}
            </Toolbar>
          </AppBar>
        
        <Box sx={{ padding: ".5rem", flexGrow: 1, overflow:"auto" }}>
          {alerts.map((alert) => (
          <AlertWrapper
            key={"alert-" + alert.id}
            severity={alert.severity}
            message={alert.message}
          />
        ))}
          <Outlet
            context={{
              user,
              setUser,
              getSession,
              session,
              addAlert,
              addRemoveLoading,
            }}
          />
        </Box>
        <Box
          sx={(theme) => ({
            width: "100%",
            backgroundColor: theme.palette.primary.main,
            borderTop:"1px solid black"
          })}
        >
          <Typography
            align="center"
            variant="h6"
            sx={(theme) => ({
              color: theme.palette.getContrastText(theme.palette.primary.main),
            })}
          >
            &copy; 2026 Nathan Baggs
          </Typography>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
