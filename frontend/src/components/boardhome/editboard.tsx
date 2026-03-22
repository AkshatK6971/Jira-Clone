import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { api } from "../../services/api";
import { type Board } from "../../pages/boardhome";

export default function EditBoardModal({ board, onClose, refresh }: { board: Board | null; onClose: () => void; refresh: () => void }) {
	const [name, setName] = useState("");

	useEffect(() => {
		const loadBoardDetails = () => {
            setName(board?.name || "");
        }

        loadBoardDetails();
	}, [board]);

    if (!board) return null;
	const updateBoard = async () => {
		await api.patch(`/board/${board.id}`, { name: name.trim() });
		toast.success("Board updated");
		refresh();
		onClose();
	};

	return (
		<div className="fixed inset-0 bg-black/40 flex items-center justify-center">
			<div className="bg-neutral-900 p-6 rounded-lg w-96 space-y-4">
				<h2 className="text-lg font-semibold">Edit Board</h2>

				<input
					className="w-full bg-neutral-800 p-2 rounded"
					value={name}
					onChange={(e) => setName(e.target.value)}
				/>

				<div className="flex justify-end gap-2">
					<button
						onClick={() => {
							setName("");
							onClose();
						}}
					>
						Cancel
					</button>

					<button
						onClick={updateBoard}
						className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500"
					>
						Save
					</button>
				</div>
			</div>
		</div>
	);
}
