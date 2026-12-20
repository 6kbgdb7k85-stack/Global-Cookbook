import { createTheme } from "@mui/material";

const cookbookOptions = {
  palette: {
    mode: 'light',
    primary: {
      main: '#34394f',
    },
    secondary: {
      main: '#7f91ad',
    },
    background: {
      default: '#f5f0e7',
    },
    text: {
      primary: '#292a32',
      secondary: '#77736f',
      disabled: '#aaa6a1',
    },
  },
};

export const cookbookTheme = createTheme(cookbookOptions);
