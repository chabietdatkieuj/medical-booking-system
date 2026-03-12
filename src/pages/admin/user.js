import { useState, useEffect } from 'react'
import ReactPaginate from 'react-paginate';
import {toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import $ from 'jquery'; 
import Swal from 'sweetalert2'
import {getMethod,postMethodPayload, postMethod, deleteMethod} from '../../services/request';


var token = localStorage.getItem("token");


async function handleAddAccount(event) {
    event.preventDefault();
    if(event.target.elements.password.value != event.target.elements.repassword.value){
        toast.error("Mật khẩu không trùng khớp");
        return;
    }
    const payload = {
        fullname: event.target.elements.fullname.value,
        email: event.target.elements.email.value,
        phone: event.target.elements.phone.value,
        password: event.target.elements.password.value
    };
    const res = await postMethodPayload('/api/user/admin/addaccount',payload)
    var result = await res.json()
    console.log(result);
    if (res.status == 417) {
        toast.error(result.defaultMessage);
    }
    if(res.status < 300){
        Swal.fire({
            title: "Thông báo",
            text: "Tạo tài khoản thành công!",
            preConfirm: () => {
                window.location.reload();
            }
        });
    }
};

var size = 10
var url = '';
const AdminUser = ()=>{
    const [items, setItems] = useState([]);
    const [user, setUser] = useState(null);
    const [pageCount, setpageCount] = useState(0);
    const [showPassword, setShowPassword] = useState(false);


    useEffect(()=>{
        const getUser = async() =>{
            var response = await getMethod('/api/user/admin/get-user-by-role?&size='+size+'&sort=id,desc&page='+0)
            var result = await response.json();
            setItems(result.content)
            setpageCount(result.totalPages)
            url = '/api/user/admin/get-user-by-role?&size='+size+'&sort=id,desc&page='
        };
        getUser();
    }, []);


    async function filterUser(){
        var role = document.getElementById("role").value
        var curUrl = '/api/user/admin/get-user-by-role?&size='+size+'&sort=id,desc&role='+role+'&page=';
        if(role == ""){
            curUrl = '/api/user/admin/get-user-by-role?&size='+size+'&sort=id,desc&page=';
        }
        var response = await getMethod(curUrl+0)
        var result = await response.json();
        setItems(result.content)
        setpageCount(result.totalPages)
        url = curUrl;
    }

    const handlePageClick = async (data)=>{
        var currentPage = data.selected
        var response = await getMethod(url+currentPage)
        var result = await response.json();
        setItems(result.content)
        setpageCount(result.totalPages)
    }

    async function lockOrUnlock(id, type) {
        var con = window.confirm("Xác nhận hành động?");
        if (con == false) {
            return;
        }
        const response = await postMethod('/api/user/admin/lockOrUnlockUser?id=' + id)
        if (response.status < 300) {
            var mess = '';
            if (type == 1) {
                mess = 'Khóa thành công'
            } else {
                mess = 'Mở khóa thành công'
            }
            toast.success(mess);
            filterUser();
        } else {
            toast.error("Thất bại");
        }
    }
    

    async function deleteUser(id) {
        var con = window.confirm("Xác nhận xóa tài khoản này, hành động không thể khôi phục?");
        if (con == false) {
            return;
        }
        const response = await deleteMethod('/api/user/admin/delete?id=' + id)
        if (response.status < 300) {
            toast.success("Xóa thành công");
            filterUser();
        } else {
            toast.error("Thất bại");
        }
    }

    async function handleUpdateAccount(event) {
        event.preventDefault();
        const payload = {
            id: user?.id,
            fullname: event.target.elements.fullname.value,
            phone: event.target.elements.phone.value,
            password: event.target.elements.password.value
        };
        const res = await postMethodPayload('/api/user/admin/update-infor',payload)
        var result = await res.json()
        console.log(result);
        if (res.status == 417) {
            toast.error(result.defaultMessage);
        }
        if(res.status < 300){
            Swal.fire({
                title: "Thông báo",
                text: "Cập nhật tài khoản thành công!",
                preConfirm: () => {
                    filterUser()
                }
            });
        }
    };

    
    
    return (
        <>
            <div class="headerpageadmin d-flex justify-content-between align-items-center p-3 bg-light border">
                <strong class="text-left"><i className='fa fa-users'></i> Quản Lý Tài Khoản</strong>
                <div class="search-wrapper d-flex align-items-center">
                    <div class="search-container">
                        <select onChange={()=>filterUser()} id='role' class="form-control">
                            <option value="">Tất cả quyền</option>
                            <option value="ROLE_USER">Tài khoản người dùng</option>
                            <option value="ROLE_ADMIN">Tài khoản admin</option>
                        </select>
                    </div>
                    <button data-bs-toggle="modal" data-bs-target="#addtk" class="btn btn-primary ms-2"><i className='fa fa-plus'></i></button>
                </div>
            </div>
            <div class="tablediv">
                <div class="headertable">
                    <span class="lbtable">Danh sách tài khoản</span>
                </div>
                <div class="divcontenttable">
                    <table id="example" class="table table-bordered">
                        <thead>
                            <tr>
                                <th>id</th>
                                <th>Tên đăng nhập</th>
                                <th>Họ tên</th>
                                <th>Số điện thoại</th>
                                <th>Ngày tạo</th>
                                <th>Quyền</th>
                                <th>Khóa</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item=>{
                                var btn = '';
                                if (item.actived == 0) {
                                    var btn = <button onClick={()=>lockOrUnlock(item.id,0)} class="btn btn-danger"><i class="fa fa-unlock"></i></button>
                                } else {
                                    var btn = <button onClick={()=>lockOrUnlock(item.id,1)} class="btn btn-primary"><i class="fa fa-lock"></i></button>
                                }
                                return  <tr>
                                    <td>{item.id}</td>
                                    <td>{item.username}</td>
                                    <td>{item.fullname}</td>
                                    <td>{item.phone}</td>
                                    <td>{item.createdDate}</td>
                                    <td>{item.authorities.name}</td>
                                    <td class="sticky-col col-cus">
                                        {btn}
                                        <button onClick={()=>setUser(item)} data-bs-toggle="modal" data-bs-target="#updatetk" class="btn btn-secondary ms-2"><i class="fa fa-edit"></i></button>
                                        <button onClick={()=>deleteUser(item.id)} class="btn btn-danger ms-2"><i class="fa fa-trash"></i></button>
                                    </td>
                                </tr>
                            }))}
                        </tbody>
                    </table>

                    <ReactPaginate 
                        marginPagesDisplayed={2} 
                        pageCount={pageCount} 
                        onPageChange={handlePageClick}
                        containerClassName={'pagination'} 
                        pageClassName={'page-item'} 
                        pageLinkClassName={'page-link'}
                        previousClassName='page-item'
                        previousLinkClassName='page-link'
                        nextClassName='page-item'
                        nextLinkClassName='page-link'
                        breakClassName='page-item'
                        breakLinkClassName='page-link' 
                        previousLabel='Trang trước'
                        nextLabel='Trang sau'
                        activeClassName='active'/>
                </div>
            </div>

            <div class="modal fade" id="addtk" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="false">
                <div class="modal-dialog modal-lg modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="exampleModalLabel">Thêm tài khoản quản trị</h5> <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
                        <div class="modal-body row">
                            <form onSubmit={handleAddAccount} class="col-sm-6" style={{margin:'auto'}}>
                                <label class="lb-form">Họ tên</label>
                                <input name='fullname' id="fullname" class="form-control"/>
                                <label class="lb-form">Số điện thoại</label>
                                <input name='phone' id="phone" class="form-control"/>
                                <label class="lb-form">Email</label>
                                <input name='email' required id="email" class="form-control"/>
                                <label class="lb-form">Mật khẩu</label>
                                <input name='password' required id="pass" type="password" class="form-control"/>
                                <label class="lb-form">Nhắc lại mật khẩu</label>
                                <input name='repassword' required id="repass" type="password" class="form-control"/>
                                <br/>
                                <button class="form-control btn btn-primary">Thêm tài khoản</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <div class="modal fade" id="updatetk" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="false">
                <div class="modal-dialog modal-lg modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="exampleModalLabel">Cập nhật thông tin tài khoản</h5> <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
                        <div class="modal-body row">
                            <form onSubmit={handleUpdateAccount}  autoComplete="off" class="col-sm-6" style={{margin:'auto'}}>
                                <input type="text" name="fake-user" autoComplete="username" style={{ display: 'none' }} />
                                <input type="password" name="fake-pass" autoComplete="current-password" style={{ display: 'none' }} />
                                <input type="password" name="fake-fullname" autoComplete="current-password" style={{ display: 'none' }} />
                                <label class="lb-form">Họ tên</label>
                                <input name='fullname' defaultValue={user?.fullname} class="form-control"/>
                                <label class="lb-form">Số điện thoại</label>
                                <input name="phone" defaultValue={user?.phone} class="form-control"/>
                                <label class="lb-form">Email</label>
                                <span class="form-control"> {user?.username}</span>
                                <label class="lb-form">Mật khẩu mới(để trống để dùng mật khẩu cũ)</label>
                                <div className="input-group">
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        className="form-control"
                                        placeholder="Mật khẩu mới"
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        <i className={`fa ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                    </button>
                                </div>
                                <br/>
                                <button class="form-control btn btn-primary">Cập nhật tài khoản</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>


        </>
    );
}

export default AdminUser;