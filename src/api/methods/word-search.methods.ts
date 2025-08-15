import axios from "axios";
import {PYTHON_BASE_URL} from "../constants.ts";

export const checkWordExisted =
  (word: string) => axios.get(`${PYTHON_BASE_URL}/search/check_exist`, {params: {word}})

export const getWordAutoComplete =
  (text: string) => axios.get<string[]>(`${PYTHON_BASE_URL}/search/auto_complete`, {params: {text}})

export const getCnAutoComplete =
  (text: string) => axios.get<string[]>(`${PYTHON_BASE_URL}/search/cn_auto_complete`, {params: {text}})