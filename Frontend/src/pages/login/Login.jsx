// src/pages/login/Login.jsx
import React, { useContext } from 'react';
import axios from 'axios';
import * as yup from "yup";
import { useForm } from 'react-hook-form';
import { yupResolver } from "@hookform/resolvers/yup";
import loginImage from "../../assets/Login.png";
import { useNavigate } from 'react-router-dom';
import { Contex } from '../../App';
import Cookies from 'js-cookie';

// Toastify imports
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Login() {
  const navigate = useNavigate();
  const { setRole, setLogin } = useContext(Contex);

  /* ------------- validation ------------- */
  const shema = yup.object().shape({
    email: yup.string().email("must be an Email..").required("This field is required"),
    password: yup.string().min(4, "Invalid password").max(30, "too much caracters for a Password").required("This field is required")
  });

  const { handleSubmit, register, formState: { errors } } = useForm({
    resolver: yupResolver(shema)
  });
  /* -------------------------------------- */

  const onSubmit = (data) => {
    axios.post('http://127.0.0.1:8000/api/login', data)
      .then(response => {
        const { token, user } = response.data;

        // Save tokens and login status
        Cookies.set('auth_token', token, { expires: 7 });
        localStorage.setItem('auth_token', token);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('role', user.role || '');
        if (user.club_id) localStorage.setItem('club_id', user.club_id);

        setRole(user.role);
        setLogin(true);

        toast.success("Login successful!");

        setTimeout(() => {
          if (user.role === "super_admin") {
            navigate("/admin");
          } else if (user.role === "admin_club") {
            navigate(`/clubs/${user.club_id}`);
          } else {
            navigate("/");
          }
        }, 1500);
      })
      .catch(error => {
        console.error('Login failed:', error);
        toast.error("Login failed! Please check your credentials.");
      });
  };

  return (
    <main
      className="public-login"
    >


      {/* ---------- WELCOME / IMAGE SIDE ---------- */}
      <section
        className="login-welcome"
      >
        <div>
          <h1>Welcom to <br /><span>Enset's Clubs</span></h1>
          <p>login to access your ccount</p>
        </div>
        <img src={loginImage} alt="" />
      </section>

      {/* ------------------ FORM SIDE ------------------ */}
      <section
        className="login-form-side"
      >
        <form
          className="login-form"
          onSubmit={handleSubmit(onSubmit)}
        >
          <span className="login-form-intro">
            <h1>Login</h1>
            <p>
              Enter your account details
            </p>
          </span>

          <span className="login-fields">
            <input
              type="text"
              id='email'
              aria-label='Email'
              autoComplete='username'
              placeholder='Email'
              {...register('email')}

            />
            {errors.email &&
              <label htmlFor="email" className='w-[90%] text-[.7rem] text-red-400'>
                {errors.email?.message}
              </label>
            }

            <input
              type="text"
              id="password"
              aria-label="Password"
              autoComplete="current-password"
              placeholder='Password'
              {...register('password')}

            />
            {errors.password &&
              <label htmlFor="password" className='w-[90%] text-[.7rem] text-red-400'>
                {errors.password?.message}
              </label>
            }

            <button
              className="btn bg-purple-600"
            >
              Login
            </button>
          </span>
        </form>
      </section>
    </main>
  );
}
