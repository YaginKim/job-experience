// Admin lock. The password only keeps students out of the editor; real write access is the GitHub token.
const PASSWORD = '0000';
const KEY = 'je.admin';

export const isAdmin = () => sessionStorage.getItem(KEY) === '1';
export const logoutAdmin = () => sessionStorage.removeItem(KEY);

export function setupAdminLogin(onEnter) {
  const $ = id => document.getElementById(id);
  const open = () => {
    if (isAdmin()) { onEnter(); return; }
    $('admin-err').textContent = ''; $('admin-pass').value = '';
    $('admin-login').classList.remove('hidden');
    setTimeout(() => $('admin-pass').focus(), 30);
  };
  const close = () => $('admin-login').classList.add('hidden');
  $('btn-admin').addEventListener('click', open);
  $('admin-cancel').addEventListener('click', close);
  $('admin-login').addEventListener('click', e => { if (e.target.id === 'admin-login') close(); });
  $('admin-login-form').addEventListener('submit', e => {
    e.preventDefault();
    if ($('admin-pass').value === PASSWORD) {
      sessionStorage.setItem(KEY, '1'); close(); onEnter();
    } else {
      $('admin-err').textContent = '비밀번호가 맞지 않아요.';
      $('admin-pass').select();
    }
  });
}
