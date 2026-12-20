//! Build text and voice agents in Rust.
//!
//! Use [`Lang`] for individual model calls or [`ChatAgent`] to run a tool loop.
//! [`live`] provides real-time voice sessions. [`speech`] and [`speech_stream`]
//! provide standalone speech clients. The host supplies credentials, tool
//! handlers, persistence and the connection to the frontend.
//!
//! See the [getting started guide](https://github.com/mitkury/aiwrapper#generate-text).

mod agent;
mod catalog;
mod compression;
mod error;
pub mod live;
mod messages;
mod mock;
mod provider;
pub mod speech;
pub mod speech_stream;
mod stream;
mod tools;
mod transport;
mod usage;

pub use agent::*;
/// The embedded [AIModels](https://github.com/mitkury/aimodels) catalog crate.
#[cfg(feature = "catalog")]
pub use aimodels;
#[cfg(feature = "catalog")]
pub use catalog::models;
pub use compression::*;
pub use error::*;
pub use messages::*;
pub use mock::*;
pub use provider::*;
pub use tokio_util::sync::CancellationToken;
pub use tools::*;
pub use transport::*;
pub use usage::*;
