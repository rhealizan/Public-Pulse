import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  InputAdornment,
  IconButton,
} from "@mui/material";
import "../styles/login.css";
import logo from "../assets/misLogo.png";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import pub from "../assets/PublicPulse.png";
import { useNavigate } from "react-router";
import { usePostLoginMutation } from "../redux/api";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const [postLogin, { isLoading }] = usePostLoginMutation();
  const navigate = useNavigate();

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm();

  const handleCredentialChange = () => {
    if (
      errors.username?.type === "server" ||
      errors.password?.type === "server"
    ) {
      clearErrors(["username", "password"]);
    }
  };

  const onSubmit = async (data) => {
    try {
      const response = await postLogin(data).unwrap(); //sends data to API using RTK Query

      localStorage.setItem("user", JSON.stringify(response?.data)); //stores user in local storage
      localStorage.setItem("token", response?.data?.token); //stores token in local storage
      localStorage.setItem("is_read_only", response?.data?.role?.is_read_only); //stores is_read_only from role

      // Check if default password (username === password)
      if (data.username === data.password) {
        localStorage.setItem("mustChangePassword", "true"); //flag for password change dialog
        localStorage.setItem("loginSuccess", "true"); //flag for showing success toast
        navigate("/dashboard", { replace: true });
        return;
      }

      localStorage.setItem("loginSuccess", "true"); //flag for showing success toast
      navigate("/dashboard"); //navigates to home page upon successful login
    } catch (error) {
      // Show error toast based on error type
      if (
        error?.status === 401 ||
        error?.data?.message?.includes("Invalid credentials") ||
        error?.data?.message?.includes("incorrect")
      ) {
        setError("username", {
          type: "server",
          message: "Invalid username or password.",
        });
        setError("password", {
          type: "server",
          message: "Invalid username or password.",
        });

        toast.error("Invalid username or password. Please try again.", {
          duration: 3000,
        });
      } else if (error?.status === 404) {
        toast.error("User not found. Please check your credentials.", {
          duration: 3000,
        });
      } else if (error?.message) {
        toast.error(error.message, {
          duration: 3000,
        });
      } else {
        toast.error("An error occurred during login. Please try again.", {
          duration: 3000,
        });
      }
    }
  };

  return (
    <Box className="login-container">
      <Box className="login-wrapper">
        <Paper className="image-box">
          <Box className="logo-container">
            <img src={pub} alt="Public Pulse" width={300} />
          </Box>
        </Paper>

        <Paper className="login-card">
          <Typography variant="body2" className="login-subtitle">
            Please login to your account
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)} className="login-form">
            <TextField
              label="Username"
              variant="filled"
              error={errors.username ? true : false}
              helperText={errors.username ? errors.username.message : ""}
              {...register("username", {
                required: "Username is required",
                onChange: handleCredentialChange,
              })} //registers the username field with validation
            />

            <TextField
              label="Password"
              variant="filled"
              error={errors.password ? true : false}
              helperText={errors.password ? errors.password.message : ""}
              type={showPassword ? "text" : "password"}
              {...register("password", {
                required: "Password is required",
                onChange: handleCredentialChange,
              })}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleClickShowPassword}>
                        {showPassword ? (
                          <VisibilityOffIcon />
                        ) : (
                          <VisibilityIcon />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              fullWidth
              variant="contained"
              type="submit"
              className="login-button"
              disabled={isLoading}
            >
              {isLoading ? "Loading..." : "Log In"}
            </Button>

            <Box>
              <Box className="powered-by">
                <img src={logo} alt="Logo" className="logo-image" />
                <Typography className="powered-by" component="small">
                  Powered By
                </Typography>
                <Typography className="powered-by">
                  <span> Management Information System</span>
                </Typography>
              </Box>
            </Box>
          </form>
        </Paper>
      </Box>
    </Box>
  );
};

export default Login;
