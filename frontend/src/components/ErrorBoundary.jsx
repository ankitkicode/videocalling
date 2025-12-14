import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex items-center justify-center h-screen bg-gray-900 text-white p-4">
                    <div className="bg-red-900/50 border border-red-500 p-6 rounded-lg max-w-lg">
                        <h1 className="text-xl font-bold mb-2">Something went wrong.</h1>
                        <p className="mb-4">Ideally, reload the page. If this persists, check console logs.</p>
                        <code className="block bg-black/50 p-2 rounded text-sm overflow-auto max-h-40">
                            {this.state.error?.toString()}
                        </code>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded"
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
