from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/*": {"origins": ["http://localhost:3000", "http://localhost:5000"]}})
    
    app.config.from_object('config.Config')
    
    with app.app_context():
        from app.routes import control_panel_api, redis_api
        app.register_blueprint(control_panel_api)
        app.register_blueprint(redis_api)
    
    return app

app = create_app()

if __name__ == '__main__':
    app.run(debug=True)