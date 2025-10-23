import { useState } from "react";
//храним состояние (данные внутри компонента)
import { ethers } from "ethers";
// Импортируем библиотеку ethers.js — она связывает наш фронтенд с блокчейном
import abi from "./abi.json";
// Импортируем ABI — это "инструкция" для фронтенда, чтобы он понимал, какие функции есть в контракте
import { CONTRACT_ADDRESS } from "./config";
// Импортируем ABI — это "инструкция" для фронтенда, чтобы он понимал, какие функции есть в контракте
import "./App.css";
// Импортируем ABI — это "инструкция" для фронтенда, чтобы он понимал, какие функции есть в контракте

export default function App() {
    const [account, setAccount] = useState(null);
    // Храним подключённый кошелёк пользователя
    const [notes, setNotes] = useState([]);
    // Храним список заметок, которые пришли из смарт-контракта
    const [input, setInput] = useState("");
    // Храним текст, который пользователь вводит в поле

    // Подключение кошелька
    const connect = async () => {
        if (!window.ethereum) return alert("Установите MetaMask");
        // Если MetaMask не установлен — выводим предупреждение
        const [acc] = await window.ethereum.request({ method: "eth_requestAccounts" });
        // Запрашиваем у MetaMask список аккаунтов
        setAccount(acc);
        // Сохранение адреса кошелька в состояние
        loadNotes(acc);
        //загружаем все заметки из блокчейна
    };

    // Функция: получаем объект смарт-контракта
    const getContract = async () => {
        const provider = new ethers.BrowserProvider(window.ethereum);
        // Provider — "читатель блокчейна", знает, где брать данные
        const signer = await provider.getSigner();
        // Signer — "подписант", нужен для отправки транзакций (addNote)
        return new ethers.Contract(CONTRACT_ADDRESS, abi, signer);
        // Signer — "подписант", нужен для отправки транзакций (addNote)
    };

    const loadNotes = async () => {
        const c = await getContract();
        const count = Number(await c.getNotesCount());
        const arr = [];
        for (let i = 0; i < count; i++) arr.push(await c.getNote(i));
        setNotes(arr);
    };

    const addNote = async () => {
        if (!input.trim()) return;
        const c = await getContract();
        const tx = await c.addNote(input);
        await tx.wait();
        setInput("");
        await loadNotes();
    };

    return (
        <div className="container">
            <h1>📓 My Web3 Notes</h1>

            {!account ? (
                <button onClick={connect} className="btn">🔗 Connect Wallet</button>
            ) : (
                <>
                    <div className="inputBox">
                        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Введите заметку" />
                        <button onClick={addNote}>Добавить</button>
                    </div>

                    <h3>Всего заметок: {notes.length}</h3>
                    <div className="cards">
                        {notes.map((n, i) => (
                            <div key={i} className="card">
                                <h4>Note #{i + 1}</h4>
                                <p>{n}</p>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}