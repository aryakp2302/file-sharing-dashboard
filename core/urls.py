# # core/urls.py
# from django.urls import path
# from . import views
# from .views import upload_file,login_api,login_page,team_page,dashboard_page,register_api
# from .views import *
# urlpatterns = [

#     # ===== PUBLIC PAGES =====
#     path("", views.login_page, name="login_page"),          # default page
#     path("login/", views.login_page, name="login"),         # optional alias
#     path("register/", views.register_page, name="register"),
#     path("logout/", views.logout_view,name="logout"),

#     # ===== PROTECTED PAGES =====
#     path("dashboard/", views.dashboard_page, name="dashboard_page"),
#     path("team/", views.team_page, name="team_page"),
#     path("dashboard/readonly/", views.dashboard_readonly_page, name="dashboard_readonly_page"),


#     # ===== APIs =====
#     path("api/login/", views.login_api, name="login_api"),
#     path("api/register/", views.register_api, name="register_api"),
#     path("api/upload/", views.upload_file, name="upload_file"),
#     path("api/select-team/", views.select_team_api, name="select_team_api"),
#     path("api/me/", views.current_user, name="current_user"),
#     path("api/my-teams/", views.my_teams, name="my_teams"),
#     path("api/create-team/", views.create_team, name="create_team"),
#     path("api/current-team/", views.current_team),
#     path("api/files/", views.list_files),
#     path("api/create-folder/", views.create_folder_api),
#     path("api/set-current-team/", views.set_current_team),
#     path("api/download/<int:file_id>/", views.download_file, name="download_file"),

# ]

from django.urls import path
from core import views

urlpatterns = [
    path("", views.login_page, name="login_page"),

    # AUTH PAGES
    path("login/", views.login_page, name="login"),
    path("register/", views.register_page, name="register"),
    path("logout/", views.logout_view, name="logout"),

    # API ENDPOINTS
    path("api/login/", views.api_login, name="api_login"),
    path("api/register/", views.api_register, name="api_register"),
    path("api/logout/", views.api_logout, name="api_logout"),

    path("team/", views.team_page, name="team_page"),
    path("api/me/", views.api_me, name="api_me"),
    path("api/my-teams/", views.api_my_teams, name="api_my_teams"),
    path("api/create-team/", views.api_create_team, name="api_create_team"),
    path("api/select-team/", views.api_select_team, name="api_select_team"),
    path("api/logout/", views.api_logout, name="api_logout"),
    path("api/current-team/", views.api_current_team, name="api_current_team"),

    path("dashboard/", views.dashboard_page, name="dashboard_page"),


    path("api/files/", views.api_files, name="api_files"),
    path("api/upload/", views.api_upload, name="api_upload"),
    path("api/create-folder/", views.api_create_folder, name="api_create_folder"),
    path("api/download/<int:file_id>/", views.api_download_file, name="api_download_file"),
    path("api/toggle-star/", views.api_toggle_star, name="api_toggle_star"),
    path("api/delete/", views.api_delete, name="api_delete"),
    path("api/rename/", views.api_rename, name="api_rename"),
    path("api/move/", views.api_move, name="api_move"),
    path("api/folders/", views.api_all_folders, name="api_all_folders"),
]