import React, { useState } from 'react';
import { useForm, router, Link } from '@inertiajs/react';
import Swal from 'sweetalert2';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import TextAreaInput from '@/Components/TextAreaInput';
import Dialog from '@/Components/Dialog';
import SecondaryButton from '@/Components/SecondaryButton';

// --- KOMPONEN BARU UNTUK INPUT KEBUTUHAN ---
const KebutuhanRow = ({ kegiatan }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        nama_kebutuhan: '',
        jumlah: '',
        satuan: '',
        harga_satuan: '',
    });

    // Hitung total estimasi secara otomatis
    const totalEstimasi = (data.jumlah && data.harga_satuan) ? data.jumlah * data.harga_satuan : 0;

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleKebutuhanSubmit = (e) => {
        e.preventDefault();
        post(route('pegawai.kegiatan.storeKebutuhan', kegiatan.id), {
            onSuccess: () => {
                closeModal();
                Swal.fire('Berhasil!', 'Data kebutuhan berhasil disimpan.', 'success');
            },
            onError: (err) => {
                const errorMessages = Object.values(err).join('<br/>');
                Swal.fire('Gagal Menyimpan!', `Terjadi kesalahan:<br/><br/>${errorMessages}`, 'error');
            },
            preserveScroll: true,
        });
    };
    
    // Cek apakah kegiatan ini sudah memiliki kebutuhan
    const dokObservasi = (kegiatan.dokumentasi ?? []).find(d => d.tipe === 'observasi');
    const hasKebutuhan = dokObservasi && dokObservasi.kebutuhans && dokObservasi.kebutuhans.length > 0;

    return (
        <>
            {/* Tombol Input/Lihat Kebutuhan */}
            {hasKebutuhan ? (
                <Link 
                    href={route('pegawai.kegiatan.showKebutuhan', kegiatan.id)} 
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 inline-block text-center"
                >
                    Lihat Kebutuhan
                </Link>
            ) : (
                <button
                    onClick={openModal}
                    className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                    Input Kebutuhan
                </button>
            )}

            {/* Modal/Dialog untuk Form Input Kebutuhan */}
            <Dialog show={isModalOpen} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                        Input Kebutuhan - {kegiatan.nama_kegiatan}
                    </h2>
                    <form onSubmit={handleKebutuhanSubmit} className="space-y-4">
                        <div>
                            <label htmlFor={`nama_kebutuhan_${kegiatan.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                                Nama Kebutuhan <span className="text-red-500">*</span>
                            </label>
                            <TextInput
                                id={`nama_kebutuhan_${kegiatan.id}`}
                                name="nama_kebutuhan"
                                className="w-full"
                                value={data.nama_kebutuhan}
                                onChange={(e) => setData('nama_kebutuhan', e.target.value)}
                                placeholder="Contoh: Alat Tulis, Konsumsi, dll"
                                required
                            />
                            <InputError message={errors.nama_kebutuhan} className="mt-1" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor={`jumlah_${kegiatan.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                                    Jumlah <span className="text-red-500">*</span>
                                </label>
                                <TextInput
                                    id={`jumlah_${kegiatan.id}`}
                                    name="jumlah"
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    className="w-full"
                                    value={data.jumlah}
                                    onChange={(e) => setData('jumlah', e.target.value)}
                                    placeholder="0"
                                    required
                                />
                                <InputError message={errors.jumlah} className="mt-1" />
                            </div>
                            
                            <div>
                                <label htmlFor={`satuan_${kegiatan.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                                    Satuan <span className="text-red-500">*</span>
                                </label>
                                <TextInput
                                    id={`satuan_${kegiatan.id}`}
                                    name="satuan"
                                    className="w-full"
                                    value={data.satuan}
                                    onChange={(e) => setData('satuan', e.target.value)}
                                    placeholder="pcs, kg, liter, dll"
                                    required
                                />
                                <InputError message={errors.satuan} className="mt-1" />
                            </div>
                        </div>
                        
                        <div>
                            <label htmlFor={`harga_satuan_${kegiatan.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                                Harga Satuan (Rp) <span className="text-red-500">*</span>
                            </label>
                            <TextInput
                                id={`harga_satuan_${kegiatan.id}`}
                                name="harga_satuan"
                                type="number"
                                min="0"
                                step="100"
                                className="w-full"
                                value={data.harga_satuan}
                                onChange={(e) => setData('harga_satuan', e.target.value)}
                                placeholder="0"
                                required
                            />
                            <InputError message={errors.harga_satuan} className="mt-1" />
                        </div>
                        
                        {/* Menampilkan Total Harga */}
                        {data.jumlah && data.harga_satuan && (
                            <div className="bg-gray-50 p-3 rounded-md">
                                <p className="text-sm text-gray-600">
                                    Total Estimasi: <span className="font-semibold text-gray-900">
                                        Rp {(parseFloat(data.jumlah || 0) * parseFloat(data.harga_satuan || 0)).toLocaleString('id-ID')}
                                    </span>
                                </p>
                            </div>
                        )}
                        
                        <div className="flex justify-end space-x-3 mt-6">
                            <SecondaryButton type="button" onClick={closeModal}>
                                Batal
                            </SecondaryButton>
                            <PrimaryButton disabled={processing}>
                                {processing ? 'Menyimpan...' : 'Simpan Kebutuhan'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Dialog>
        </>
    );
};

const FormRow = ({ kegiatan }) => {
    const [showModal, setShowModal] = useState(false);
    
    // Form untuk dokumentasi observasi
    const { data, setData, post, processing, errors, reset } = useForm({
        kegiatan_id: kegiatan.id,
        nama_dokumentasi: '',
        deskripsi: '',
        fotos: [],
    });

    const handleKonfirmasi = (kegiatanId) => {
        Swal.fire({
            title: 'Lanjut ke Tahap Berikutnya',
            text: 'Apakah Anda yakin ingin melanjutkan kegiatan ini ke tahap berikutnya?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Ya, Lanjutkan!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('pegawai.kegiatan.lanjutTahapBerikutnya', kegiatanId), {}, {
                    onSuccess: () => {
                        Swal.fire('Berhasil!', 'Kegiatan telah dilanjutkan ke tahap berikutnya.', 'success');
                    },
                    onError: (error) => {
                        const errorMessages = Object.values(error).join('\n');
                        Swal.fire('Gagal!', `Terjadi kesalahan: ${errorMessages}`, 'error');
                    }
                });
            }
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        post(route('pegawai.kegiatan.storeObservasi', kegiatan.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowModal(false);
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil Disimpan!',
                    text: 'Dokumentasi observasi telah tersimpan. Silakan lanjutkan dengan input kebutuhan jika diperlukan.',
                });
                // Refresh halaman atau update state untuk menampilkan status terbaru
                router.reload({ only: ['kegiatans'] });
            },
            onError: (error) => {
                const errorMessages = Object.values(error).join('\n');
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal!',
                    text: `Pastikan semua data sudah terisi dengan benar. \n\n ${errorMessages}`,
                });
            }
        });
    };

    // Cek apakah sudah ada dokumentasi observasi
    const dokObservasi = (kegiatan.dokumentasi ?? []).find(d => d.tipe === 'observasi');

    return (
        <>
            <tr className="bg-white border-b">
                <td className="px-4 py-3 align-top">{kegiatan.nama_kegiatan}</td>
                <td className="px-4 py-3 align-top">{kegiatan.tanggal_kegiatan}</td>
                <td className="px-4 py-3 align-top">
                    {dokObservasi ? (
                        <span className="px-2 py-1 font-semibold leading-tight text-green-700 bg-green-100 rounded-full">
                            Sudah Diisi
                        </span>
                    ) : (
                        <span className="px-2 py-1 font-semibold leading-tight text-orange-700 bg-orange-100 rounded-full">
                            Belum Diisi
                        </span>
                    )}
                </td>
                <td className="px-4 py-3">
                    {dokObservasi ? (
                        <button
                            onClick={() => setShowModal(true)}
                            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                            Edit Dokumentasi
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowModal(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            Isi Dokumentasi
                        </button>
                    )}
                </td>
                <td className="px-4 py-3">
                    <KebutuhanRow kegiatan={kegiatan} />
                </td>
                <td className="px-4 py-3 align-middle text-center">
                    <button
                        onClick={() => handleKonfirmasi(kegiatan.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        Lanjut ke Tahap Berikutnya
                    </button>
                </td>
            </tr>

            {/* Modal untuk Dokumentasi Observasi */}
            <Dialog show={showModal} onClose={() => setShowModal(false)}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                        Isi Dokumentasi Observasi - {kegiatan.nama_kegiatan}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor={`nama_dokumentasi_${kegiatan.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                                Judul Dokumentasi
                            </label>
                            <TextInput
                                id={`nama_dokumentasi_${kegiatan.id}`}
                                name="nama_dokumentasi"
                                className="w-full"
                                value={data.nama_dokumentasi}
                                onChange={(e) => setData('nama_dokumentasi', e.target.value)}
                                required
                            />
                            <InputError message={errors.nama_dokumentasi} className="mt-1" />
                        </div>
                        <div>
                            <label htmlFor={`deskripsi_${kegiatan.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                                Catatan Observasi
                            </label>
                            <TextAreaInput
                                id={`deskripsi_${kegiatan.id}`}
                                name="deskripsi"
                                className="w-full"
                                rows="4"
                                value={data.deskripsi}
                                onChange={(e) => setData('deskripsi', e.target.value)}
                            />
                            <InputError message={errors.deskripsi} className="mt-1" />
                        </div>
                        <div>
                            <label htmlFor={`fotos_${kegiatan.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                                Unggah Foto Bukti (Bisa lebih dari 1)
                            </label>
                            <input
                                id={`fotos_${kegiatan.id}`}
                                type="file"
                                name="fotos"
                                multiple
                                accept="image/*"
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                onChange={(e) => setData('fotos', Array.from(e.target.files))}
                            />
                            <InputError message={errors.fotos} className="mt-1" />
                        </div>
                        <div className="flex justify-end space-x-3 mt-6">
                            <SecondaryButton type="button" onClick={() => setShowModal(false)}>
                                Batal
                            </SecondaryButton>
                            <PrimaryButton disabled={processing}>
                                {processing ? 'Menyimpan...' : 'Simpan Dokumentasi'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Dialog>
        </>
    );
};

export default function DokumentasiObservasiView({ kegiatans }) {
    return (
        <div className="overflow-auto">
            <table className="w-full text-sm text-left rtl:text-right text-gray-500">
                <thead className="text-xs text-gray-100 uppercase bg-gray-700">
                    <tr className="text-nowrap">
                        <th className="px-4 py-3">Nama Kegiatan</th>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Isi Dokumentasi</th>
                        <th className="px-4 py-3">Kebutuhan</th>
                        <th className="px-4 py-3 text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    {kegiatans.data.length > 0 ? (
                        kegiatans.data.map((kegiatan) => {
                            // Tampilkan semua kegiatan, baik yang sudah ada dokumentasi maupun belum
                            return <FormRow key={kegiatan.id} kegiatan={kegiatan} />;
                        })
                    ) : (
                        <tr>
                            <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                                Tidak ada kegiatan yang memerlukan dokumentasi observasi.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}